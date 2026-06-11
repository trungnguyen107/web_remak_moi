-- =====================================================================
-- AUTH TABLES MIGRATION
-- Remak Vietnam — tieuam.com
-- Chạy: psql $DATABASE_URL -f auth_tables.sql
-- =====================================================================

-- ── 1. Thêm cột vào customers ─────────────────────────────────────────
ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS email_verified_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_login_at      TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS login_provider     VARCHAR(30) DEFAULT 'local';

-- ── 2. refresh_tokens ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id           SERIAL PRIMARY KEY,
  token_hash   VARCHAR(128) NOT NULL UNIQUE,   -- SHA-256(raw_token)
  user_type    VARCHAR(20)  NOT NULL,          -- 'user' | 'customer'
  user_id      INT          REFERENCES users(id)     ON DELETE CASCADE,
  customer_id  INT          REFERENCES customers(id) ON DELETE CASCADE,
  device_info  VARCHAR(500),
  ip_address   VARCHAR(45),
  expires_at   TIMESTAMPTZ  NOT NULL,
  revoked_at   TIMESTAMPTZ,                    -- NULL = còn hiệu lực
  created_at   TIMESTAMPTZ  DEFAULT NOW(),
  -- Đảm bảo chỉ một trong hai FK được set
  CONSTRAINT chk_rt_owner CHECK (
    (user_id IS NOT NULL AND customer_id IS NULL) OR
    (user_id IS NULL AND customer_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_rt_user     ON refresh_tokens(user_type, user_id);
CREATE INDEX IF NOT EXISTS idx_rt_customer ON refresh_tokens(user_type, customer_id);
CREATE INDEX IF NOT EXISTS idx_rt_expires  ON refresh_tokens(expires_at);

-- ── 3. password_reset_tokens ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id          SERIAL PRIMARY KEY,
  token_hash  VARCHAR(128) NOT NULL UNIQUE,
  user_type   VARCHAR(20)  NOT NULL,          -- 'user' | 'customer'
  user_id     INT          REFERENCES users(id)     ON DELETE CASCADE,
  customer_id INT          REFERENCES customers(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ  NOT NULL,          -- now() + 15 min
  used_at     TIMESTAMPTZ,                    -- NULL = chưa dùng
  created_at  TIMESTAMPTZ  DEFAULT NOW(),
  CONSTRAINT chk_prt_owner CHECK (
    (user_id IS NOT NULL AND customer_id IS NULL) OR
    (user_id IS NULL AND customer_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_prt_user     ON password_reset_tokens(user_type, user_id);
CREATE INDEX IF NOT EXISTS idx_prt_customer ON password_reset_tokens(user_type, customer_id);

-- ── 4. email_verify_tokens ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS email_verify_tokens (
  id          SERIAL PRIMARY KEY,
  token       VARCHAR(128) NOT NULL UNIQUE,
  customer_id INT          NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ  NOT NULL,          -- now() + 24h
  verified_at TIMESTAMPTZ,                    -- NULL = chưa verify
  created_at  TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evt_customer ON email_verify_tokens(customer_id);

-- ── 5. login_attempts ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS login_attempts (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(255) NOT NULL,
  user_type      VARCHAR(20)  NOT NULL,
  ip_address     VARCHAR(45)  NOT NULL,
  success        BOOLEAN      NOT NULL DEFAULT FALSE,
  failure_reason VARCHAR(100),                -- 'bad_password'|'not_found'|'inactive'|'locked'
  user_agent     VARCHAR(500),
  created_at     TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_la_email   ON login_attempts(email, user_type);
CREATE INDEX IF NOT EXISTS idx_la_ip      ON login_attempts(ip_address);
CREATE INDEX IF NOT EXISTS idx_la_created ON login_attempts(created_at);

-- Tự động xóa log cũ hơn 90 ngày (chạy bằng pg_cron hoặc cron job)
-- DELETE FROM login_attempts WHERE created_at < NOW() - INTERVAL '90 days';

-- ── 6. admin_two_factor ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_two_factor (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  secret       VARCHAR(255) NOT NULL,         -- TOTP secret (AES encrypted)
  backup_codes JSONB        NOT NULL,         -- array of hashed backup codes
  is_enabled   BOOLEAN      NOT NULL DEFAULT FALSE,
  enabled_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ  DEFAULT NOW(),
  updated_at   TIMESTAMPTZ  DEFAULT NOW()
);

-- ── 7. Seed roles nếu chưa có ─────────────────────────────────────────
INSERT INTO roles (code, name, description) VALUES
  ('super_admin', 'Super Admin',    'Toàn quyền hệ thống'),
  ('admin',       'Admin',          'Quản trị viên, trừ phân quyền'),
  ('manager',     'Quản lý',        'Quản lý đơn hàng, sản phẩm, nội dung'),
  ('sales',       'Kinh doanh',     'Xem đơn hàng, liên hệ, báo giá'),
  ('content',     'Nội dung',       'Quản lý blog, tin tức, SEO')
ON CONFLICT (code) DO NOTHING;

-- =====================================================================
-- XONG
-- =====================================================================
