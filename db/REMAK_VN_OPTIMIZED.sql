-- ============================================================================
-- REMAK.VN OPTIMIZED DATABASE - PostgreSQL
-- Fixed: All missing columns, Prisma-compatible
-- Features: Products + Flash Sales + Blog + News + Calculators + CRM
-- Updated: Added proper UTF-8 encoding for Vietnamese characters
-- ============================================================================

-- Set proper encoding and locale
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

DROP DATABASE IF EXISTS remak_vn;
CREATE DATABASE remak_vn
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

\c remak_vn;

-- ============================================================================
-- 🔑 MODULE 1: AUTHENTICATION & RBAC
-- ============================================================================

CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  avatar_url VARCHAR(500),
  phone VARCHAR(20),
  role_id INTEGER NOT NULL REFERENCES roles(id),
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role_id ON users(role_id);

CREATE TABLE user_permissions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permission_name VARCHAR(100) NOT NULL,
  granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, permission_name)
);

-- ============================================================================
-- 📦 MODULE 2: PRODUCTS & CATALOG
-- ============================================================================

CREATE TABLE brands (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  logo_url VARCHAR(500),
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  website VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_brands_slug ON brands(slug);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  icon_url VARCHAR(500),
  image_url VARCHAR(500),
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  parent_id INTEGER REFERENCES categories(id),
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  meta_title TEXT,     -- Changed to TEXT for proper UTF-8 support
  meta_description TEXT, -- Changed to TEXT for proper UTF-8 support
  canonical_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_is_active ON categories(is_active);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(100) UNIQUE NOT NULL,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  short_description TEXT,     -- Changed to TEXT for proper UTF-8 support
  
  category_id INTEGER NOT NULL REFERENCES categories(id),
  brand_id INTEGER REFERENCES brands(id),
  
  price DECIMAL(15,2) NOT NULL,
  original_price DECIMAL(15,2),
  cost_price DECIMAL(15,2),
  
  stock_quantity INTEGER DEFAULT 0,
  stock_status TEXT,   -- Changed to TEXT for proper UTF-8 support
  
  images JSONB,
  specifications JSONB,
  attributes JSONB,
  
  view_count INTEGER DEFAULT 0,
  avg_rating DECIMAL(3,2) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  meta_title TEXT,     -- Changed to TEXT for proper UTF-8 support
  meta_description TEXT, -- Changed to TEXT for proper UTF-8 support
  meta_keywords TEXT,  -- Changed to TEXT for proper UTF-8 support
  schema_json JSONB,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_brand_id ON products(brand_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_is_featured ON products(is_featured);

CREATE TABLE product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT,           -- Changed to TEXT for proper UTF-8 support
  sku VARCHAR(100) UNIQUE,
  variant_attributes JSONB,
  price DECIMAL(15,2),
  stock_quantity INTEGER,
  image_url VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);

CREATE TABLE product_images (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url VARCHAR(500) NOT NULL,
  alt_text TEXT,       -- Changed to TEXT for proper UTF-8 support
  display_order INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_images_product_id ON product_images(product_id);

CREATE TABLE product_reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_id INTEGER,
  reviewer_name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  reviewer_email VARCHAR(255) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,          -- Changed to TEXT for proper UTF-8 support
  content TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX idx_product_reviews_is_approved ON product_reviews(is_approved);

-- ============================================================================
-- 🏷️ MODULE 3: PROMOTIONS & FLASH SALES
-- ============================================================================

CREATE TABLE promotions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  promotion_type TEXT, -- Changed to TEXT for proper UTF-8 support
  discount_type TEXT,  -- Changed to TEXT for proper UTF-8 support
  discount_value DECIMAL(15,2),
  discount_percent DECIMAL(5,2),
  min_order_value DECIMAL(15,2),
  max_discount_amount DECIMAL(15,2),
  usage_limit INTEGER,
  usage_count INTEGER DEFAULT 0,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_promotions_slug ON promotions(slug);
CREATE INDEX idx_promotions_is_active ON promotions(is_active);

CREATE TABLE flash_sales (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  banner_image_url VARCHAR(500),
  
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  
  discount_type TEXT,  -- Changed to TEXT for proper UTF-8 support
  discount_value DECIMAL(15,2),
  discount_percent DECIMAL(5,2),
  
  quantity_limit INTEGER,
  quantity_sold INTEGER DEFAULT 0,
  
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_flash_sales_slug ON flash_sales(slug);
CREATE INDEX idx_flash_sales_start_time ON flash_sales(start_time);
CREATE INDEX idx_flash_sales_end_time ON flash_sales(end_time);

CREATE TABLE flash_sale_products (
  id SERIAL PRIMARY KEY,
  flash_sale_id INTEGER NOT NULL REFERENCES flash_sales(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  flash_price DECIMAL(15,2),
  quantity_limit INTEGER,
  quantity_sold INTEGER DEFAULT 0,
  display_order INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_flash_sale_products_flash_sale_id ON flash_sale_products(flash_sale_id);

CREATE TABLE discount_codes (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  discount_type TEXT,  -- Changed to TEXT for proper UTF-8 support
  discount_value DECIMAL(15,2),
  discount_percent DECIMAL(5,2),
  min_order_value DECIMAL(15,2),
  max_discount_amount DECIMAL(15,2),
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMP,
  valid_until TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_discount_codes_code ON discount_codes(code);

-- ============================================================================
-- 📝 MODULE 4: CONTENT (Blog + News + Tutorial)
-- ============================================================================

CREATE TABLE blog_categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  image_url VARCHAR(500),
  icon_url VARCHAR(500),
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  meta_title TEXT,     -- Changed to TEXT for proper UTF-8 support
  meta_description TEXT, -- Changed to TEXT for proper UTF-8 support
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_blog_categories_slug ON blog_categories(slug);

CREATE TABLE blog_posts (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT,        -- Changed to TEXT for proper UTF-8 support
  content TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  featured_image_url VARCHAR(500),
  
  category_id INTEGER REFERENCES blog_categories(id),
  author_id INTEGER NOT NULL REFERENCES users(id),
  
  status VARCHAR(50) DEFAULT 'draft',
  published_at TIMESTAMP,
  
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  
  meta_title TEXT,     -- Changed to TEXT for proper UTF-8 support
  meta_description TEXT, -- Changed to TEXT for proper UTF-8 support
  schema_json JSONB,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_blog_posts_status ON blog_posts(status);
CREATE INDEX idx_blog_posts_author_id ON blog_posts(author_id);
CREATE INDEX idx_blog_posts_published_at ON blog_posts(published_at);

CREATE TABLE blog_comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  author_email VARCHAR(255) NOT NULL,
  content TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_blog_comments_post_id ON blog_comments(post_id);

CREATE TABLE news_categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  icon_url VARCHAR(500),
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_news_categories_slug ON news_categories(slug);

CREATE TABLE news_articles (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT,        -- Changed to TEXT for proper UTF-8 support
  content TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  featured_image_url VARCHAR(500),
  
  category_id INTEGER REFERENCES news_categories(id),
  author_id INTEGER REFERENCES users(id),
  source_url VARCHAR(500),
  
  status VARCHAR(50) DEFAULT 'published',
  published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  view_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  
  meta_title TEXT,     -- Changed to TEXT for proper UTF-8 support
  meta_description TEXT, -- Changed to TEXT for proper UTF-8 support
  schema_json JSONB,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_news_articles_slug ON news_articles(slug);
CREATE INDEX idx_news_articles_published_at ON news_articles(published_at);

CREATE TABLE faqs (
  id SERIAL PRIMARY KEY,
  category VARCHAR(100),
  product_id INTEGER REFERENCES products(id),
  question TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  answer TEXT NOT NULL,   -- Changed to TEXT for proper UTF-8 support
  is_active BOOLEAN DEFAULT true,
  helpful_count INTEGER DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_faqs_category ON faqs(category);

-- ============================================================================
-- 💡 MODULE 5: TOOLS & CALCULATORS
-- ============================================================================

CREATE TABLE tools (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,    -- Changed to TEXT for proper UTF-8 support
  tool_type TEXT,      -- Changed to TEXT for proper UTF-8 support
  icon_url VARCHAR(500),
  banner_image_url VARCHAR(500),
  
  config_json JSONB,
  formula_json JSONB,
  
  is_active BOOLEAN DEFAULT true,
  view_count INTEGER DEFAULT 0,
  
  meta_title TEXT,     -- Changed to TEXT for proper UTF-8 support
  meta_description TEXT, -- Changed to TEXT for proper UTF-8 support
  schema_json JSONB,
  
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tools_slug ON tools(slug);

CREATE TABLE tool_inputs (
  id SERIAL PRIMARY KEY,
  tool_id INTEGER NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  input_key TEXT NOT NULL,    -- Changed to TEXT for proper UTF-8 support
  input_label TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  input_type TEXT,            -- Changed to TEXT for proper UTF-8 support
  input_unit VARCHAR(50),
  default_value VARCHAR(255),
  min_value DECIMAL(15,2),
  max_value DECIMAL(15,2),
  required BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tool_inputs_tool_id ON tool_inputs(tool_id);

CREATE TABLE tool_outputs (
  id SERIAL PRIMARY KEY,
  tool_id INTEGER NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  output_key TEXT NOT NULL,    -- Changed to TEXT for proper UTF-8 support
  output_label TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  output_type TEXT,            -- Changed to TEXT for proper UTF-8 support
  output_unit VARCHAR(50),
  formula_expression TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tool_outputs_tool_id ON tool_outputs(tool_id);

CREATE TABLE tool_calculations (
  id SERIAL PRIMARY KEY,
  tool_id INTEGER NOT NULL REFERENCES tools(id),
  customer_id INTEGER,
  input_data JSONB NOT NULL,
  output_data JSONB NOT NULL,
  session_id VARCHAR(100),
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tool_calculations_tool_id ON tool_calculations(tool_id);

-- ============================================================================
-- 👥 MODULE 6: CUSTOMERS & CRM
-- ============================================================================

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE,
  full_name TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  password_hash VARCHAR(255),
  avatar_url VARCHAR(500),
  
  company_name TEXT,     -- Changed to TEXT for proper UTF-8 support
  tax_number VARCHAR(50),
  
  total_orders INTEGER DEFAULT 0,
  total_spent DECIMAL(15,2) DEFAULT 0,
  loyalty_points INTEGER DEFAULT 0,
  referral_code VARCHAR(50) UNIQUE,
  referred_by INTEGER REFERENCES customers(id),
  
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone);

CREATE TABLE customer_addresses (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL, -- Changed to TEXT for proper UTF-8 support
  phone TEXT NOT NULL,     -- Changed to TEXT for proper UTF-8 support
  address TEXT NOT NULL,   -- Changed to TEXT for proper UTF-8 support
  city TEXT NOT NULL,      -- Changed to TEXT for proper UTF-8 support
  district TEXT,           -- Changed to TEXT for proper UTF-8 support
  ward TEXT,               -- Changed to TEXT for proper UTF-8 support
  zip_code TEXT,           -- Changed to TEXT for proper UTF-8 support
  address_type TEXT,       -- Changed to TEXT for proper UTF-8 support
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customer_addresses_customer_id ON customer_addresses(customer_id);

CREATE TABLE customer_wishlist (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(customer_id, product_id)
);

CREATE TABLE customer_wallet (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER UNIQUE NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  balance DECIMAL(15,2) DEFAULT 0,
  last_updated TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wallet_transactions (
  id SERIAL PRIMARY KEY,
  wallet_id INTEGER NOT NULL REFERENCES customer_wallet(id) ON DELETE CASCADE,
  transaction_type VARCHAR(50),
  amount DECIMAL(15,2) NOT NULL,
  description TEXT,
  related_order_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wallet_transactions_wallet_id ON wallet_transactions(wallet_id);

-- ============================================================================
-- 🛒 MODULE 7: SHOPPING & ORDERS
-- ============================================================================

CREATE TABLE shopping_carts (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(100) UNIQUE,
  customer_id INTEGER REFERENCES customers(id),
  total_items INTEGER DEFAULT 0,
  subtotal DECIMAL(15,2) DEFAULT 0,
  discount_amount DECIMAL(15,2) DEFAULT 0,
  total_price DECIMAL(15,2) DEFAULT 0,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shopping_carts_session_id ON shopping_carts(session_id);
CREATE INDEX idx_shopping_carts_customer_id ON shopping_carts(customer_id);

CREATE TABLE cart_items (
  id SERIAL PRIMARY KEY,
  cart_id INTEGER NOT NULL REFERENCES shopping_carts(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  variant_id INTEGER REFERENCES product_variants(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  line_total DECIMAL(15,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(100) UNIQUE NOT NULL,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  
  customer_name TEXT NOT NULL,  -- Changed to TEXT for proper UTF-8 support
  customer_email VARCHAR(255) NOT NULL,
  customer_phone TEXT,          -- Changed to TEXT for proper UTF-8 support
  
  shipping_address TEXT NOT NULL,
  shipping_city TEXT,           -- Changed to TEXT for proper UTF-8 support
  shipping_district TEXT,       -- Changed to TEXT for proper UTF-8 support
  billing_address TEXT,         -- Changed to TEXT for proper UTF-8 support
  
  subtotal DECIMAL(15,2) NOT NULL,
  discount_amount DECIMAL(15,2) DEFAULT 0,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  shipping_cost DECIMAL(15,2) DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  
  status VARCHAR(50) DEFAULT 'pending',
  payment_status VARCHAR(50) DEFAULT 'unpaid',
  shipping_status VARCHAR(50) DEFAULT 'not_shipped',
  
  notes TEXT,
  admin_notes TEXT,
  
  discount_code_id INTEGER REFERENCES discount_codes(id),
  assigned_to INTEGER REFERENCES users(id),
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  variant_id INTEGER REFERENCES product_variants(id),
  product_sku VARCHAR(100),
  product_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  discount_percent DECIMAL(5,2) DEFAULT 0,
  line_total DECIMAL(15,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id),
  payment_method VARCHAR(50),
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'VND',
  status VARCHAR(50) DEFAULT 'pending',
  transaction_id VARCHAR(100) UNIQUE,
  response_data JSONB,
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_status ON payments(status);

CREATE TABLE shipments (
  id SERIAL PRIMARY KEY,
  order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id),
  tracking_number VARCHAR(100) UNIQUE,
  carrier VARCHAR(100),
  shipped_at TIMESTAMP,
  delivered_at TIMESTAMP,
  estimated_delivery_date DATE,
  status VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 📊 MODULE 8: ANALYTICS & SEO
-- ============================================================================

CREATE TABLE analytics_events (
  id SERIAL PRIMARY KEY,
  event_name VARCHAR(100) NOT NULL,
  event_category VARCHAR(100),
  page_url VARCHAR(500),
  product_id INTEGER REFERENCES products(id),
  customer_id INTEGER REFERENCES customers(id),
  session_id VARCHAR(100),
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_analytics_events_event_name ON analytics_events(event_name);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);

CREATE TABLE page_seo (
  id SERIAL PRIMARY KEY,
  page_type VARCHAR(100) NOT NULL,
  page_id INTEGER,
  page_url VARCHAR(500),
  meta_title VARCHAR(160),
  meta_description VARCHAR(160),
  meta_keywords VARCHAR(255),
  og_image_url VARCHAR(500),
  canonical_url VARCHAR(500),
  h1_tag VARCHAR(255),
  schema_json JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_page_seo_page_type_id ON page_seo(page_type, page_id);

CREATE TABLE website_stats (
  id SERIAL PRIMARY KEY,
  stat_date DATE UNIQUE NOT NULL,
  total_visits INTEGER DEFAULT 0,
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(15,2) DEFAULT 0,
  new_customers INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- ⚙️ MODULE 9: ADMIN & SYSTEM
-- ============================================================================

CREATE TABLE contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,           -- Changed to TEXT for proper UTF-8 support
  email VARCHAR(255) NOT NULL,
  phone TEXT,                   -- Changed to TEXT for proper UTF-8 support
  subject TEXT NOT NULL,        -- Changed to TEXT for proper UTF-8 support
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'new',
  priority VARCHAR(50) DEFAULT 'normal',
  reply_message TEXT,
  replied_by INTEGER REFERENCES users(id),
  replied_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contact_messages_email ON contact_messages(email);
CREATE INDEX idx_contact_messages_status ON contact_messages(status);

CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id INTEGER,
  old_data JSONB,
  new_data JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

CREATE TABLE system_settings (
  id SERIAL PRIMARY KEY,
  setting_key VARCHAR(255) UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type VARCHAR(50),
  description VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE seo_config (
  id SERIAL PRIMARY KEY,
  site_name VARCHAR(255),
  site_description TEXT,
  google_analytics_id VARCHAR(100),
  google_search_console_id VARCHAR(100),
  facebook_pixel_id VARCHAR(100),
  og_image_url VARCHAR(500),
  twitter_handle VARCHAR(100),
  robots_txt TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SAMPLE DATA
-- ============================================================================

INSERT INTO roles (code, name) VALUES
  ('admin', 'Administrator'),
  ('editor', 'Editor'),
  ('support', 'Customer Support'),
  ('analyst', 'Analyst');

INSERT INTO users (username, email, password_hash, full_name, role_id) VALUES
  ('admin', 'admin@remak.vn', '$2b$10$hash', 'Administrator', 1);

INSERT INTO brands (name, slug) VALUES
  ('Canon', 'canon'),
  ('Xerox', 'xerox'),
  ('Ricoh', 'ricoh');

INSERT INTO categories (name, slug, is_active) VALUES
  ('Máy In', 'may-in', true),
  ('Máy Photocopy', 'may-photocopy', true),
  ('Máy Scan', 'may-scan', true);

INSERT INTO blog_categories (name, slug, is_active) VALUES
  ('Kiến thức', 'kien-thuc', true),
  ('Hướng dẫn', 'huong-dan', true),
  ('Bảo trì', 'bao-tri', true);

INSERT INTO news_categories (name, slug, is_active) VALUES
  ('Thị trường', 'thi-truong', true),
  ('Công nghệ', 'cong-nghe', true);

-- ============================================================================
-- DONE
-- ============================================================================

SELECT 'Database created successfully!' as status;
SELECT COUNT(*) as total_tables FROM information_schema.tables WHERE table_schema = 'public';
