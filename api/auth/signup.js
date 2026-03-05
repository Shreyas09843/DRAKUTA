// api/auth/signup.js
// POST /auth/signup
// Body: { email, password, role, full_name, phone }
// Returns: { message }

import { handlePreflight, setCorsHeaders } from '../_cors.js';
import { pool } from '../../db.js';
import { hashPassword } from '../../auth/password.js';
import { randomUUID } from 'crypto';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password, role, full_name, phone } = req.body || {};

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  if (!password || password.length < 8) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 8 characters' });
  }
  if (!role || !['developer', 'client'].includes(role)) {
    return res.status(400).json({ error: 'Role must be developer or client' });
  }
  if (!full_name || full_name.trim().length < 2) {
    return res.status(400).json({ error: 'Full name is required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  const password_hash = await hashPassword(password);

  try {
    await pool.query(
      `insert into public.users (id, email, password_hash, role, full_name, phone)
       values ($1, $2, $3, $4, $5, $6)`,
      [
        randomUUID(),
        email.toLowerCase().trim(),
        password_hash,
        role,
        full_name.trim(),
        phone?.trim() || null,
      ],
    );
  } catch (e) {
    // Unique violation
    if (e?.code === '23505') {
      return res.status(409).json({
        error: 'An account with this email already exists. Please log in.',
      });
    }
    console.error('[signup] db error:', e?.message);
    return res.status(500).json({ error: 'Failed to create account' });
  }

  return res.status(200).json({
    message: 'Account created! Please log in.',
  });
}

