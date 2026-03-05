## Backend setup (no Supabase)

This backend is an Express server with:
- Postgres database (`pg`)
- Email/password auth (`bcryptjs` + `jsonwebtoken`)
- Google login (OAuth2) via `google-auth-library`

### 1) Requirements
- Node.js 18+ (20 recommended)
- A Postgres database (Railway/Render/Neon, or local)

### 2) Create the database schema
Run the SQL in:
- `migrations/001_init.sql`

Where to run it:
- **Railway**: database → Query tab → paste SQL
- **Render**: use the Render Postgres “Connect” info and run via any SQL client (psql/TablePlus)
- **Local**: `psql` against your local DB

### 3) Configure environment variables
Create `.env` in the repo root (copy from `.env.example`) and set:
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (optional; default `7d`)
- `AUTH_FRONTEND_REDIRECT_TO`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL`

Local defaults that match your frontend on port 4000:

```bash
PORT=5000
AUTH_FRONTEND_REDIRECT_TO=http://localhost:4000
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
```

### 4) Install and run

```bash
npm install
npm run dev
```

Health check:
- `GET http://localhost:5000/healthz`

### 5) API endpoints
- `POST /auth/signup` body: `{ email, password, role, full_name, phone }`
- `POST /auth/login` body: `{ email, password }`
- `GET /auth/google?role=developer|client`
- `GET /auth/google/callback`

### 6) Google OAuth configuration
In Google Cloud Console (OAuth Client → Web application):
- **Authorized JavaScript origins**:
  - `http://localhost:5000` (local)
  - your production backend origin (Render/Railway URL)
- **Authorized redirect URIs**:
  - `http://localhost:5000/auth/google/callback` (local)
  - `https://<your-backend-domain>/auth/google/callback` (production)

Then set `GOOGLE_CALLBACK_URL` to match the redirect URI you are using.

### 7) Deploy to Render/Railway
- Deploy as a normal Node web service.
- Start command: `npm start`
- Add all environment variables from section (3).
- Make sure the Postgres migration SQL has been run once.

