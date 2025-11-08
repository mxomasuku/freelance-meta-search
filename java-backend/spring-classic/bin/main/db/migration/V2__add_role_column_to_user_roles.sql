-- 1) Add the column (no NOT NULL yet)
ALTER TABLE user_roles
  ADD COLUMN IF NOT EXISTS role VARCHAR(50);

-- 2) Backfill existing rows so there are no NULLs
--    Pick the value that actually exists in your Java enum, e.g. 'USER'
UPDATE user_roles
SET role = 'USER'
WHERE role IS NULL;

-- 3) Set a default for future inserts (optional but useful)
ALTER TABLE user_roles
  ALTER COLUMN role SET DEFAULT 'USER';

-- 4) Now it's safe to enforce NOT NULL
ALTER TABLE user_roles
  ALTER COLUMN role SET NOT NULL;

-- 5) (Optional) Add a uniqueness guard later once you're sure no dupes will exist
-- CREATE UNIQUE INDEX IF NOT EXISTS ux_user_roles_user_role
--   ON user_roles(user_id, role);