/**
 * Supabase Auth middleware. The browser sends the Supabase access token
 * from the login endpoint, then the backend validates it with Supabase
 * before loading the matching Vik profile from PostgreSQL via Hyperdrive.
 */
import { queryOne } from './db.js';

export async function authenticate(c, next) {
  const auth = c.req.header('Authorization');
  if (!auth || !auth.startsWith('Bearer ')) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  const token = auth.slice(7);
  const baseUrl = c.env.SUPABASE_URL?.replace(/\/$/, '');
  const publishableKey = c.env.SUPABASE_PUBLISHABLE_KEY;
  if (!baseUrl || !publishableKey) {
    return c.json({ error: 'Supabase authentication is not configured' }, 503);
  }

  let response;
  try {
    response = await fetch(
      `${baseUrl}/auth/v1/user`,
      { headers: { apikey: publishableKey, Authorization: `Bearer ${token}` } }
    );
  } catch (err) {
    console.error('Supabase token validation request failed:', err);
    return c.json({ error: 'Unable to verify Supabase session' }, 502);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.id) {
    return c.json({ error: 'Invalid or expired Supabase token' }, 401);
  }

  // Hyperdrive is a PostgreSQL connection, not a D1 database binding.
  // Use the same PostgreSQL query helper as the auth and API routes.
  const user = await queryOne(
    c.env.HYPERDRIVE,
    'SELECT id, username, email, display_name, profile_picture, role, xp, level, streak FROM users WHERE supabase_uid = ?',
    data.id
  );

  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  c.user = user;
  c.token = token;
  await next();
}

/**
 * Role-based authorization middleware
 */
export function requireRole(...roles) {
  return async (c, next) => {
    if (!c.user) {
      return c.json({ error: 'Authentication required' }, 401);
    }
    if (!roles.includes(c.user.role)) {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }
    await next();
  };
}
