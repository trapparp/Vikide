-- Supabase Authentication migration
-- Supabase owns passwords and identity. D1 continues to store Vik profiles,
-- lessons, projects, and progress.
ALTER TABLE users ADD COLUMN supabase_uid TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_supabase_uid ON users(supabase_uid);
