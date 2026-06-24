-- Seed blog_categories for Remak Vietnam
-- Run: psql $DATABASE_URL -f db/seed_blog_categories.sql

INSERT INTO blog_categories (name, slug, description, display_order, is_active)
VALUES
  ('Kiến thức Cách Âm',    'kien-thuc-cach-am',    'Hướng dẫn và kiến thức về vật liệu cách âm',    1, true),
  ('Kiến thức Cách Nhiệt', 'kien-thuc-cach-nhiet', 'Hướng dẫn và kiến thức về vật liệu cách nhiệt', 2, true),
  ('Kiến thức Tiêu Âm',    'kien-thuc-tieu-am',    'Hướng dẫn và kiến thức về vật liệu tiêu âm',    3, true),
  ('Hướng dẫn thi công',   'huong-dan-thi-cong',   'Quy trình và kỹ thuật thi công thực tế',         4, true),
  ('Tin tức ngành',         'tin-tuc-nganh',         'Cập nhật xu hướng và tin tức ngành xây dựng',   5, true),
  ('Dự án tiêu biểu',      'du-an-tieu-bieu',       'Các công trình tiêu biểu đã thực hiện',         6, true)
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name,
      description = EXCLUDED.description,
      display_order = EXCLUDED.display_order,
      is_active = EXCLUDED.is_active;
