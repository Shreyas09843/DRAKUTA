import express from 'express';

import login from './api/auth/login.js';
import signup from './api/auth/signup.js';
import google from './api/auth/google.js';
import googleCallback from './api/auth/google-callback.js';
import developerProfile from './api/developer/profile.js';
import projects from './api/projects.js';
import contact from './api/contact.js';
import developerApply from './api/developer-apply.js';
import projectSubmit from './api/project-submit.js';
import { setCorsHeaders } from './api/_cors.js';

const app = express();

app.use(express.json({ limit: '1mb' }));

// Global CORS preflight handler — needed for all POST routes
app.options('{*path}', (req, res) => {
  setCorsHeaders(req, res);
  res.sendStatus(204);
});

// Health check (useful for Render/Railway)
app.get('/healthz', (_req, res) => res.status(200).send('ok'));

// Keep the same public paths your frontend expects
app.post('/auth/login', (req, res) => login(req, res));
app.post('/auth/signup', (req, res) => signup(req, res));
app.get('/auth/google', (req, res) => google(req, res));
app.get('/auth/google/callback', (req, res) => googleCallback(req, res));

// Optional: support the /api/* paths too (matches your old Vercel rewrites)
app.post('/api/auth/login', (req, res) => login(req, res));
app.post('/api/auth/signup', (req, res) => signup(req, res));
app.get('/api/auth/google', (req, res) => google(req, res));
app.get('/api/auth/google-callback', (req, res) => googleCallback(req, res));

// Form submission routes (auth required)
app.post('/developer/profile', (req, res) => developerProfile(req, res));
app.post('/projects', (req, res) => projects(req, res));
app.post('/api/contact', (req, res) => contact(req, res));

// Open form submissions (no auth required)
app.post('/developer-apply', (req, res) => developerApply(req, res));
app.post('/api/developer-apply', (req, res) => developerApply(req, res));
app.post('/project-submit', (req, res) => projectSubmit(req, res));
app.post('/api/project-submit', (req, res) => projectSubmit(req, res));

const port = Number(process.env.PORT || 5000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend running on http://localhost:${port}`);
});

