// api/auth/google.js
// GET /auth/google
// Redirects the browser to Google's OAuth consent screen (no Supabase)

import { handlePreflight, setCorsHeaders } from '../_cors.js';
import { buildGoogleAuthUrl } from '../../auth/google.js';
import { signOAuthState } from '../../auth/jwt.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  setCorsHeaders(req, res);

  const role = ['developer', 'client'].includes(req.query.role)
    ? req.query.role
    : 'developer';

  let url;
  try {
    const stateToken = signOAuthState({ role });
    url = buildGoogleAuthUrl({ role, stateToken });
  } catch (e) {
    console.error('[google] config error:', e?.message);
    return res.status(500).json({ error: 'Google sign-in not configured' });
  }

  return res.redirect(302, url);
}

