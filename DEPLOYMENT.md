# DRAKUTA — Deployment & Changes Summary

## Files Modified

### Frontend (HTML)
- **index.html** — Removed custom cursor; auth UI (Login/Signup hidden when logged in, dashboard card shown); unauth cards intercept click → show "Please log in or sign up", open modal; auth card: Developer → "Your Workspace" → developer.html, Client → "Your Projects" → Coming Soon; mobile responsive; page toast; query param `?open=signin` opens login modal
- **drakuta-client.html** — Removed custom cursor; links `drakuta.html` → `index.html`; login check for build overlay and form submit; Connect modal submits to `POST /api/contact`; open login modal on redirect with `?open=signin`
- **drakuta-developer.html** — Removed custom cursor; links `drakuta.html` → `index.html`; login check for form submit; redirect to `index.html?open=signin` when not logged in
- **developer.html** — Removed custom cursor (triangular SVG); Log Out clears session and redirects to index; Profile/Achievements/Settings → "Coming Soon"; Explore button → "Coming Soon"
- **drakuta-community.html** — Removed custom cursor; links `drakuta.html` → `index.html`

### Backend (Node/Express)
- **server.js** — Added routes: `POST /developer/profile`, `POST /projects`, `POST /api/contact`
- **auth/jwt.js** — Added `verifyAccessToken()` for protected routes
- **api/_cors.js** — Added `https://drakuta-api.onrender.com` to allowed origins

### New Files
- **api/developer/profile.js** — Handles developer profile form submission (JWT required)
- **api/projects.js** — Handles client project form submission (JWT required)
- **api/contact.js** — Handles Connect / Request a call form (name, email, message)
- **migrations/002_forms.sql** — Tables: `developer_profiles`, `projects`, `contact_requests`

---

## Database Setup

1. Run migrations in order (if not already done):

   ```sql
   -- migrations/001_init.sql (users table)
   -- migrations/002_forms.sql (developer_profiles, projects, contact_requests)
   ```

2. In Supabase / Render Postgres SQL editor, paste and run `migrations/002_forms.sql`.

---

## Redeploy on Render

1. **Push to Git:**
   ```bash
   git add .
   git commit -m "Mobile responsive, auth UI, form submission, cursor removal"
   git push origin main
   ```

2. **Render auto-deploys** if connected to your repo.

3. **Run migration manually** on your Render Postgres:
   - Render Dashboard → Your Postgres DB → Connect
   - Run the contents of `migrations/002_forms.sql`

4. **Environment variables** (must be set on Render):
   - `DATABASE_URL`
   - `JWT_SECRET`

5. **Frontend hosting** (Vercel / Netlify / static): Deploy the HTML files. Ensure `API_BASE` points to your Render backend (e.g. `https://drakuta-api.onrender.com`). You can set `DRAKUTA_API_BASE` or `localStorage.setItem('DRAKUTA_API_BASE', 'https://your-api.onrender.com')` for custom API URL.

---

## Summary of Behaviour

| Scenario | Behaviour |
|----------|-----------|
| First visit (not logged in) | Login, Sign Up visible; Developer/Client cards show "Please log in or sign up" on click |
| Logged in (Developer) | Login/Signup hidden; single card "Your Workspace" → developer.html |
| Logged in (Client) | Login/Signup hidden; single card "Your Projects" → "Coming Soon" on click |
| Form submit (Developer profile) | Requires login; POST `/developer/profile` |
| Form submit (Client project) | Requires login; POST `/projects` |
| Connect modal / Request a call | POST `/api/contact`; saves name, email, message |
| Custom cursor | Removed everywhere; standard browser cursor used |
