// POST /developer/profile — Developer profile submission
// Requires: Authorization: Bearer <token>
// Body: { profile: { personal, skills, education, availability, motivation, links, extra } }

import { handlePreflight, setCorsHeaders } from '../_cors.js';
import { pool } from '../../db.js';
import { verifyAccessToken } from '../../auth/jwt.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = req.headers.authorization;
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const userId = payload?.sub;
  if (!userId) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  const { profile } = req.body || {};
  if (!profile || typeof profile !== 'object') {
    return res.status(400).json({ error: 'Profile data is required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  try {
    const { rows } = await pool.query(
      `insert into public.developer_profiles (user_id, profile_data)
       values ($1, $2)
       returning id`,
      [userId, JSON.stringify(profile)],
    );
    const saved = rows[0];
    return res.status(200).json({ profile: { id: saved?.id } });
  } catch (e) {
    if (e?.code === '42P01') {
      return res.status(500).json({ error: 'Database table not found. Run migrations/002_forms.sql' });
    }
    console.error('[developer/profile] db error:', e?.message);
    return res.status(500).json({ error: 'Failed to save profile' });
  }
}
