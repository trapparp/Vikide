import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(
  /\/$/,
  ''
);
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as
  | string
  | undefined;

if (!supabaseUrl || !supabasePublishableKey) {
  console.warn(
    '[Supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. ' +
      'Copy vik-ide/.env.example to vik-ide/.env.local and fill in the public values.'
  );
}

export const supabase =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey)
    : null;

/**
 * Lightweight startup check. It reads the current Auth session and does not
 * create users, change data, or require the database password.
 */
export async function checkSupabaseConnection(): Promise<boolean> {
  if (!supabase) return false;

  const { error } = await supabase.auth.getSession();
  if (error) {
    console.warn('[Supabase] Connection check failed:', error.message);
    return false;
  }

  return true;
}

