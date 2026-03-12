// POST /api/developer-apply — Developer application (no auth required)
// Body: { profile: { personal: { fname, lname, email, phone, ... }, skills, education, ... } }

import { handlePreflight, setCorsHeaders } from './_cors.js';
import { pool } from '../db.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { profile } = req.body || {};

  if (!profile || typeof profile !== 'object') {
    return res.status(400).json({ error: 'Profile data is required' });
  }

  const personal = profile.personal || {};
  const name = [personal.fname, personal.lname].filter(Boolean).join(' ').trim();
  const email = personal.email?.trim();
  const phone = personal.phone?.trim() || null;

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Name is required (first name + last name)' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  try {
    const result = await pool.query(
      `insert into public.developer_applications (name, email, phone, profile_data)
       values ($1, $2, $3, $4)
       returning id`,
      [name, email, phone, JSON.stringify(profile)],
    );
    const id = result.rows[0]?.id;
    return res.status(200).json({
      application: { id },
      message: 'Application received. Our team will review your profile and reach out shortly.',
    });
  } catch (e) {
    if (e?.code === '42P01') {
      return res.status(500).json({ error: 'Database table not found. Run migrations/003_open_forms.sql' });
    }
    console.error('[developer-apply] db error:', e?.message);
    return res.status(500).json({ error: 'Failed to submit application' });
  }
}
