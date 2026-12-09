-- Firebase Authentication migration
-- Firebase owns passwords and identity. D1 continues to store Vik profiles,
-- lessons, projects, and progress.
ALTER TABLE users ADD COLUMN firebase_uid TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);
