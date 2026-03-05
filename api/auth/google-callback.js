// api/auth/google-callback.js
// GET /auth/google/callback

import { pool } from '../../db.js';
import { getGoogleOAuthClient } from '../../auth/google.js';
import { verifyOAuthState, signAccessToken } from '../../auth/jwt.js';
import { randomUUID } from 'crypto';

export default async function handler(req, res) {
  const { code, state } = req.query;

  const frontendRedirect =
    process.env.AUTH_FRONTEND_REDIRECT_TO || 'https://drakuta.in';

  if (!code) {
    return res.redirect(302, `${frontendRedirect}?auth_error=missing_code`);
  }

  let role = 'developer';
  if (state) {
    try {
      const decoded = verifyOAuthState(state);
      if (decoded?.role && ['developer', 'client'].includes(decoded.role)) {
        role = decoded.role;
      }
    } catch (_e) {
      // ignore bad/expired state
    }
  }

  let googleUser;
  try {
    const client = getGoogleOAuthClient();
    const { tokens } = await client.getToken(code);

    const idToken = tokens.id_token;
    if (!idToken) throw new Error('Missing id_token');

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload?.email) throw new Error('Missing Google user info');

    googleUser = {
      sub: payload.sub,
      email: payload.email,
      full_name: payload.name || payload.given_name || '',
    };
  } catch (e) {
    console.error('[google-callback] token exchange error:', e?.message);
    return res.redirect(302, `${frontendRedirect}?auth_error=exchange_failed`);
  }

  let userRow;
  try {
    // 1) If google_sub already exists, use it
    const bySub = await pool.query(
      `select id, email, role, full_name, phone
       from public.users
       where google_sub = $1
       limit 1`,
      [googleUser.sub],
    );
    if (bySub.rows[0]) {
      userRow = bySub.rows[0];
    } else {
      // 2) If email exists, link it to this google_sub
      const byEmail = await pool.query(
        `select id, email, role, full_name, phone
         from public.users
         where email = $1
         limit 1`,
        [googleUser.email.toLowerCase().trim()],
      );
      if (byEmail.rows[0]) {
        const existing = byEmail.rows[0];
        const updated = await pool.query(
          `update public.users
           set google_sub = $1,
               full_name = coalesce(nullif(full_name, ''), $2)
           where id = $3
           returning id, email, role, full_name, phone`,
          [googleUser.sub, googleUser.full_name, existing.id],
        );
        userRow = updated.rows[0];
      } else {
        // 3) Create new user
        const created = await pool.query(
          `insert into public.users (id, email, password_hash, role, full_name, phone, google_sub)
           values ($1, $2, null, $3, $4, null, $5)
           returning id, email, role, full_name, phone`,
          [
            randomUUID(),
            googleUser.email.toLowerCase().trim(),
            role,
            googleUser.full_name,
            googleUser.sub,
          ],
        );
        userRow = created.rows[0];
      }
    }
  } catch (e) {
    console.error('[google-callback] db error:', e?.message);
    return res.redirect(302, `${frontendRedirect}?auth_error=db_failed`);
  }

  const token = signAccessToken(userRow);

  const sessionPayload = JSON.stringify({
    token,
    user: {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
      full_name: userRow.full_name || '',
    },
  });

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Signing in...</title></head>
<body>
<script>
try {
  localStorage.setItem('DRAKUTA_SESSION', ${JSON.stringify(sessionPayload)});
} catch(e) {}
window.location.replace(${JSON.stringify(frontendRedirect)});
</script>
<noscript>
  <meta http-equiv="refresh" content="0;url=${frontendRedirect}">
</noscript>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  return res.status(200).send(html);
}

