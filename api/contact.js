// POST /api/contact — Contact / request a call form submission
// Body: { name, email, message, source? }

import { handlePreflight, setCorsHeaders } from './_cors.js';
import { pool } from '../db.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, message, source } = req.body || {};

  const nameTrimmed = name?.trim();
  const emailTrimmed = email?.trim();

  if (!nameTrimmed || nameTrimmed.length < 2) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  try {
    await pool.query(
      `insert into public.contact_requests (name, email, message, source)
       values ($1, $2, $3, $4)`,
      [nameTrimmed, emailTrimmed, message?.trim() || null, source?.trim() || null],
    );
    return res.status(200).json({ message: 'Message received. We\'ll be in touch soon.' });
  } catch (e) {
    if (e?.code === '42P01') {
      return res.status(500).json({ error: 'Database table not found. Run migrations/002_forms.sql' });
    }
    console.error('[contact] db error:', e?.message);
    return res.status(500).json({ error: 'Failed to submit message' });
  }
}
