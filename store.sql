-- Temporarily make owner_id nullable for demo data insertion
ALTER TABLE stores ALTER COLUMN owner_id DROP NOT NULL;

-- Insert sample stores with null owner_id for demo
INSERT INTO stores (owner_id, name, description, store_category_id, logo_url, banner_url, address, city, country, phone_number, email, website_url, is_active)
SELECT
  NULL,
  s.name,
  s.description,
  sc.id,
  s.logo_url,
  s.banner_url,
  s.address,
  s.city,
  s.country,
  s.phone_number,
  s.email,
  s.website_url,
  s.is_active
FROM (VALUES
  ('TechHub Electronics', 'Your one-stop shop for the latest gadgets and electronics', 'Electronics', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?q=80&w=2000&auto=format&fit=crop', '123 Tech St', 'Silicon Valley', 'US', '+14085551234', 'contact@techhub.com', 'https://techhub.com', true),
  ('Fashion Forward', 'Trendy clothing and accessories for every occasion', 'Fashion', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000&auto=format&fit=crop', '456 Fashion Ave', 'New York', 'US', '+12125551234', 'info@fashionforward.com', 'https://fashionforward.com', true),
  ('Home & Garden Depot', 'Everything you need for your home and garden projects', 'Home & Garden', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=2000&auto=format&fit=crop', '789 Garden Ln', 'Portland', 'US', '+15035551234', 'support@hgd.com', 'https://hgd.com', true),
  ('Sports Pro Shop', 'High-quality sports equipment and apparel', 'Sports', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2000&auto=format&fit=crop', '321 Sports Blvd', 'Denver', 'US', '+13035551234', 'sales@sportspro.com', 'https://sportspro.com', true),
  ('Gourmet Delights', 'Premium food and beverage products', 'Food & Beverage', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2000&auto=format&fit=crop', '654 Food Ct', 'San Francisco', 'US', '+14155551234', 'orders@gourmetdelights.com', 'https://gourmetdelights.com', true),
  ('Bookworm Paradise', 'Wide selection of books, magazines, and digital media', 'Books & Media', 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=2000&auto=format&fit=crop', '987 Book St', 'Boston', 'US', '+16175551234', 'contact@bookworm.com', 'https://bookworm.com', true),
  ('Audio Masters', 'Premium audio equipment and accessories', 'Electronics', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=2000&auto=format&fit=crop', '147 Sound Ave', 'Nashville', 'US', '+16155551234', 'info@audiomasters.com', 'https://audiomasters.com', true),
  ('FitLife Gear', 'Fitness equipment and wearable technology', 'Sports', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2000&auto=format&fit=crop', '258 Fitness Ln', 'Austin', 'US', '+15125551234', 'support@fitlife.com', 'https://fitlife.com', true),
  ('Green Thumb Nursery', 'Plants, gardening supplies, and outdoor decor', 'Home & Garden', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=2000&auto=format&fit=crop', '369 Plant Rd', 'Seattle', 'US', '+12065551234', 'info@greenthumb.com', 'https://greenthumb.com', true),
  ('Style Central', 'Fashion apparel and accessories for all ages', 'Fashion', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000&auto=format&fit=crop', '741 Style St', 'Miami', 'US', '+13055551234', 'contact@stylecentral.com', 'https://stylecentral.com', true),
  ('Tech Accessories Plus', 'Computer accessories and peripherals', 'Electronics', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?q=80&w=2000&auto=format&fit=crop', '852 Gadget Blvd', 'Atlanta', 'US', '+14045551234', 'sales@techplus.com', 'https://techplus.com', true),
  ('Culinary Corner', 'Kitchen gadgets and gourmet ingredients', 'Food & Beverage', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=2000&auto=format&fit=crop', '963 Kitchen Way', 'New Orleans', 'US', '+15045551234', 'info@culinarycorner.com', 'https://culinarycorner.com', true)
) AS s(name, description, store_category_name, logo_url, banner_url, address, city, country, phone_number, email, website_url, is_active)
LEFT JOIN store_categories sc ON sc.name = s.store_category_name
ON CONFLICT DO NOTHING;

-- Note: The owner_id remains nullable for demo purposes.
-- When you create users, you can update the stores with real owner_ids:
-- UPDATE stores SET owner_id = 'real-user-uuid' WHERE owner_id IS NULL;