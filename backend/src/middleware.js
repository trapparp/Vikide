/**
 * Supabase Auth middleware. The browser sends the Supabase access token
 * from the login endpoint, then the backend looks it up with Supabase before
 * loading the matching Vik profile from D1.
 */
export async function authenticate(c, next) {
  const auth = c.req.header('Authorization');
  if (!auth || !auth.startsWith('Bearer ')) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  const token = auth.slice(7);
  const baseUrl = c.env.SUPABASE_URL?.replace(/\/$/, '');
  const publishableKey = c.env.SUPABASE_PUBLISHABLE_KEY;
  if (!baseUrl || !publishableKey) return c.json({ error: 'Supabase authentication is not configured' }, 503);

  const response = await fetch(
    `${baseUrl}/auth/v1/user`,
    { headers: { apikey: publishableKey, Authorization: `Bearer ${token}` } }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.id) {
    return c.json({ error: 'Invalid or expired Supabase token' }, 401);
  }

  // Supabase owns identity; D1 stores Vik-specific profile and learning data.
  const user = await c.env.HYPERDRIVE.prepare(
    'SELECT id, username, email, display_name, profile_picture, role, xp, level, streak FROM users WHERE supabase_uid = ?'
  ).bind(data.id).first();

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
