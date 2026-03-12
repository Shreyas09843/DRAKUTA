// POST /api/project-submit — Client project submission (no auth required)
// Body: { genre, title, description, timeline, budgetValue, budgetLabel, contactName, contactEmail, contactPhone, company, refs, notes }

import { handlePreflight, setCorsHeaders } from './_cors.js';
import { pool } from '../db.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    genre, title, description, timeline,
    budgetValue, budgetLabel,
    contactName, contactEmail, contactPhone,
    company, refs, notes,
  } = req.body || {};

  const titleTrimmed = title?.trim();
  const emailTrimmed = contactEmail?.trim();
  const nameTrimmed = contactName?.trim();

  if (!titleTrimmed) {
    return res.status(400).json({ error: 'Project title is required' });
  }
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    return res.status(400).json({ error: 'Valid contact email is required' });
  }
  if (!nameTrimmed || nameTrimmed.length < 2) {
    return res.status(400).json({ error: 'Contact name is required' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Server misconfigured (missing DATABASE_URL)' });
  }

  try {
    const result = await pool.query(
      `insert into public.project_submissions
        (genre, title, description, timeline, budget_value, budget_label,
         contact_name, contact_email, contact_phone, company, refs, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       returning id`,
      [
        genre?.trim() || null,
        titleTrimmed,
        description?.trim() || null,
        timeline?.trim() || null,
        budgetValue ? Number(budgetValue) : null,
        budgetLabel?.trim() || null,
        nameTrimmed,
        emailTrimmed,
        contactPhone?.trim() || null,
        company?.trim() || null,
        refs?.trim() || null,
        notes?.trim() || null,
      ],
    );
    const id = result.rows[0]?.id;
    return res.status(200).json({
      project: { id },
      message: 'Project brief received. Our team will review it and get back to you shortly.',
    });
  } catch (e) {
    if (e?.code === '42P01') {
      return res.status(500).json({ error: 'Database table not found. Run migrations/003_open_forms.sql' });
    }
    console.error('[project-submit] db error:', e?.message);
    return res.status(500).json({ error: 'Failed to submit project' });
  }
}
