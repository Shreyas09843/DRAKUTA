// POST /projects — Client project submission
// Requires: Authorization: Bearer <token>
// Body: { genre, title, description, timeline, budgetValue, budgetLabel, contactName, contactEmail, contactPhone, company, refs, notes }

import { handlePreflight, setCorsHeaders } from './_cors.js';
import { pool } from '../db.js';
import { verifyAccessToken } from '../auth/jwt.js';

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

  const body = req.body || {};
  const title = body.title?.trim();
  const contactEmail = body.contactEmail?.trim();

  if (!title || title.length < 2) {
    return res.status(400).json({ error: 'Project title is required' });
  }
  if (!contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return res.status(400).json({ error: 'Valid contact email is required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  try {
    const { rows } = await pool.query(
      `insert into public.projects (
        user_id, genre, title, description, timeline,
        budget_value, budget_label,
        contact_name, contact_email, contact_phone, company, refs, notes
      ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      returning id`,
      [
        userId,
        body.genre || null,
        title,
        body.description?.trim() || null,
        body.timeline?.trim() || null,
        body.budgetValue ?? null,
        body.budgetLabel || null,
        body.contactName?.trim() || null,
        contactEmail,
        body.contactPhone?.trim() || null,
        body.company?.trim() || null,
        body.refs?.trim() || null,
        body.notes?.trim() || null,
      ],
    );
    const project = rows[0];
    return res.status(200).json({ project: { id: project?.id } });
  } catch (e) {
    if (e?.code === '42P01') {
      return res.status(500).json({ error: 'Database table not found. Run migrations/002_forms.sql' });
    }
    console.error('[projects] db error:', e?.message);
    return res.status(500).json({ error: 'Failed to submit project' });
  }
}
