import jwt from 'jsonwebtoken';

export function signAccessToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Missing JWT_SECRET');

  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    secret,
    { expiresIn },
  );
}

export function signOAuthState(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Missing JWT_SECRET');

  // Short-lived state token to carry role safely through the OAuth redirect.
  return jwt.sign(payload, secret, { expiresIn: '10m' });
}

export function verifyOAuthState(state) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Missing JWT_SECRET');

  return jwt.verify(state, secret);
}

export function verifyAccessToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Missing JWT_SECRET');

  return jwt.verify(token, secret);
}

