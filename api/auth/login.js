// api/auth/login.js
// POST /auth/login
// Body: { email, password }
// Returns: { token, user: { id, email, role, full_name, phone } }

import { handlePreflight, setCorsHeaders } from '../_cors.js';
import { pool } from '../../db.js';
import { verifyPassword } from '../../auth/password.js';
import { signAccessToken } from '../../auth/jwt.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  let userRow;
  try {
    const { rows } = await pool.query(
      `select id, email, password_hash, role, full_name, phone
       from public.users
       where email = $1
       limit 1`,
      [normalizedEmail],
    );
    userRow = rows[0];
  } catch (e) {
    console.error('[login] db error:', e?.message);
    return res.status(500).json({ error: 'Login failed' });
  }

  const ok = await verifyPassword(password, userRow?.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Incorrect email or password' });
  }

  const token = signAccessToken(userRow);

  return res.status(200).json({
    token,
    user: {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
      full_name: userRow.full_name || '',
      phone: userRow.phone || null,
    },
  });
}

