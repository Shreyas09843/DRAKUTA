import { OAuth2Client } from 'google-auth-library';

export function getGoogleOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_CALLBACK_URL;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      'Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_CALLBACK_URL',
    );
  }

  return new OAuth2Client({
    clientId,
    clientSecret,
    redirectUri,
  });
}

export function buildGoogleAuthUrl({ role, stateToken }) {
  const client = getGoogleOAuthClient();

  return client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['openid', 'email', 'profile'],
    state: stateToken,
    // keep role redundantly if you ever debug state; not trusted
    // @ts-ignore google-auth-library typings allow this
    include_granted_scopes: true,
  });
}

