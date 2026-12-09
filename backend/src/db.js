// Database helpers for Vik IDE on Supabase Postgres via Cloudflare Hyperdrive.
import postgres from 'postgres';

const clients = new Map();

function getClient(binding) {
  const connectionString = binding?.connectionString || binding;
  if (!connectionString) throw new Error('Supabase Postgres connection is not configured');
  if (!clients.has(connectionString)) {
    clients.set(connectionString, postgres(connectionString, {
      max: 1,
      prepare: false,
      fetch_types: false,
    }));
  }
  return clients.get(connectionString);
}

function pgSql(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`)
    .replace(/datetime\('now'\)/g, 'now()');
}

/**
 * Run a query that returns all matching rows
 */
export async function queryAll(db, sql, ...bind) {
  return await getClient(db).unsafe(pgSql(sql), bind);
}

/**
 * Run a query that returns a single row (or null)
 */
export async function queryOne(db, sql, ...bind) {
  const rows = await getClient(db).unsafe(pgSql(sql), bind);
  return rows[0] || null;
}

/**
 * Run a write query (INSERT, UPDATE, DELETE) - returns D1 result
 */
export async function execute(db, sql, ...bind) {
  return await getClient(db).unsafe(pgSql(sql), bind);
}

/**
 * Generate a simple CUID-like ID using crypto
 */
export function generateId() {
  const timestamp = Date.now().toString(36);
  const random = crypto.getRandomValues(new Uint8Array(12));
  let randStr = '';
  for (let i = 0; i < 12; i++) {
    randStr += random[i].toString(36).padStart(2, '0');
  }
  return `c${timestamp}${randStr}`;
}

/**
 * Get current UTC timestamp string
 */
export function now() {
  return new Date().toISOString();
}
