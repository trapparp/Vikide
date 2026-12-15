import { serve } from '@hono/node-server';
import app from './index.js';

const port = Number(process.env.PORT || 3001);

const env = {
  // Keep the existing Hono handlers working while moving off Cloudflare.
  // The current query helpers accept a PostgreSQL connection string here.
  HYPERDRIVE: process.env.DATABASE_URL,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  FRONTEND_URL: process.env.FRONTEND_URL,
};

const missing = ['HYPERDRIVE', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY']
  .filter((key) => !env[key]);

if (missing.length) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

serve({
  fetch: (request) => app.fetch(request, env),
  port,
  hostname: '0.0.0.0',
});

console.log(`Vikide Node API listening on port ${port}`);
