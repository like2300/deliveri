-- Final Database Schema for Deliveri App - Supabase Format
-- Complete schema with tables, relationships, and fake data

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop all existing tables (and their dependencies) to ensure a clean slate
-- Drop child tables first due to foreign key constraints
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS stores CASCADE;
DROP TABLE IF EXISTS store_categories CASCADE;
-- profiles table is handled by Supabase auth, so we don't drop it completely
-- Instead, we'll just truncate it if needed later
TRUNCATE TABLE profiles;

-- Create profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone_country_code TEXT DEFAULT '+1',
  phone_number TEXT,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'US',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create store categories table
CREATE TABLE IF NOT EXISTS store_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create stores table
CREATE TABLE IF NOT EXISTS stores (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  store_category_id UUID REFERENCES store_categories(id) ON DELETE SET NULL,
  logo_url TEXT,
  banner_url TEXT,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'US',
  phone_country_code TEXT DEFAULT '+1',
  phone_number TEXT,
  email TEXT,
  website_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(owner_id) -- One store per owner for now
);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  image_url TEXT,
  tag TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  stock_quantity INTEGER DEFAULT 0 CHECK (stock_quantity >= 0),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  delivery_address TEXT,
  delivery_city TEXT,
  delivery_country TEXT DEFAULT 'US',
  delivery_instructions TEXT,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  delivered_at TIMESTAMP WITH TIME ZONE
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL, -- Store snapshot for historical data
  product_price DECIMAL(10,2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create cart_items table (for shopping cart)
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id TEXT, -- For guest carts
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, product_id),
  UNIQUE(session_id, product_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_store_category_id ON stores(store_category_id);
CREATE INDEX IF NOT EXISTS idx_stores_is_active ON stores(is_active);
CREATE INDEX IF NOT EXISTS idx_products_store_id ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_session_id ON cart_items(session_id);

-- Row Level Security (RLS) policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid duplicate policy errors)
DO $$
BEGIN
  -- Profiles policies
  DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

  -- Store categories policies
  DROP POLICY IF EXISTS "Anyone can view store categories" ON store_categories;

  -- Stores policies
  DROP POLICY IF EXISTS "Store owners can view their own store" ON stores;
  DROP POLICY IF EXISTS "Store owners can insert their own store" ON stores;
  DROP POLICY IF EXISTS "Store owners can update their own store" ON stores;
  DROP POLICY IF EXISTS "Anyone can view active stores" ON stores;

  -- Categories policies
  DROP POLICY IF EXISTS "Anyone can view categories" ON categories;

  -- Products policies
  DROP POLICY IF EXISTS "Anyone can view active products" ON products;
  DROP POLICY IF EXISTS "Store owners can manage their products" ON products;

  -- Orders policies
  DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
  DROP POLICY IF EXISTS "Users can insert their own orders" ON orders;
  DROP POLICY IF EXISTS "Users can update their own orders" ON orders;

  -- Order items policies
  DROP POLICY IF EXISTS "Users can view their own order items" ON order_items;
  DROP POLICY IF EXISTS "Users can insert their own order items" ON order_items;

  -- Cart items policies
  DROP POLICY IF EXISTS "Users can view their own cart items" ON cart_items;
  DROP POLICY IF EXISTS "Users can insert their own cart items" ON cart_items;
  DROP POLICY IF EXISTS "Users can update their own cart items" ON cart_items;
  DROP POLICY IF EXISTS "Users can delete their own cart items" ON cart_items;
  DROP POLICY IF EXISTS "Guests can view their cart items" ON cart_items;
  DROP POLICY IF EXISTS "Guests can insert cart items" ON cart_items;
  DROP POLICY IF EXISTS "Guests can update their cart items" ON cart_items;
  DROP POLICY IF EXISTS "Guests can delete their cart items" ON cart_items;
END $$;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Store categories policies (public read)
CREATE POLICY "Anyone can view store categories" ON store_categories
  FOR SELECT USING (true);

-- Stores policies
CREATE POLICY "Store owners can view their own store" ON stores
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Store owners can insert their own store" ON stores
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Store owners can update their own store" ON stores
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Anyone can view active stores" ON stores
  FOR SELECT USING (is_active = true);

-- Categories policies (public read)
CREATE POLICY "Anyone can view categories" ON categories
  FOR SELECT USING (true);

-- Products policies (public read for active products)
CREATE POLICY "Anyone can view active products" ON products
  FOR SELECT USING (is_active = true);

CREATE POLICY "Store owners can manage their products" ON products
  FOR ALL USING (
    store_id IS NULL OR
    EXISTS (
      SELECT 1 FROM stores
      WHERE stores.id = products.store_id
      AND stores.owner_id = auth.uid()
    )
  );

-- Orders policies
CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own orders" ON orders
  FOR UPDATE USING (auth.uid() = user_id);

-- Order items policies
CREATE POLICY "Users can view their own order items" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own order items" ON order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Cart items policies
CREATE POLICY "Users can view their own cart items" ON cart_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cart items" ON cart_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cart items" ON cart_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cart items" ON cart_items
  FOR DELETE USING (auth.uid() = user_id);

-- Guest cart policies (for users not logged in)
CREATE POLICY "Guests can view their cart items" ON cart_items
  FOR SELECT USING (auth.uid() IS NULL AND user_id IS NULL);

CREATE POLICY "Guests can insert cart items" ON cart_items
  FOR INSERT WITH CHECK (auth.uid() IS NULL AND user_id IS NULL);

CREATE POLICY "Guests can update their cart items" ON cart_items
  FOR UPDATE USING (auth.uid() IS NULL AND user_id IS NULL);

CREATE POLICY "Guests can delete their cart items" ON cart_items
  FOR DELETE USING (auth.uid() IS NULL AND user_id IS NULL);

-- Functions for updating updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing triggers if they exist (to avoid duplicate trigger errors)
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS update_store_categories_updated_at ON store_categories;
DROP TRIGGER IF EXISTS update_stores_updated_at ON stores;
DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;
DROP TRIGGER IF EXISTS update_products_updated_at ON products;
DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
DROP TRIGGER IF EXISTS update_order_items_updated_at ON order_items;
DROP TRIGGER IF EXISTS update_cart_items_updated_at ON cart_items;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_store_categories_updated_at BEFORE UPDATE ON store_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON stores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_order_items_updated_at BEFORE UPDATE ON order_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON cart_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for store categories
INSERT INTO store_categories (name, description, image_url) VALUES
  ('Electronics', 'Electronic devices and gadgets', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop'),
  ('Fashion', 'Clothing and fashion accessories', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop'),
  ('Home & Garden', 'Home improvement and gardening supplies', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=1000&auto=format&fit=crop'),
  ('Sports', 'Sports equipment and accessories', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop'),
  ('Food & Beverage', 'Food, beverages and groceries', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop'),
  ('Books & Media', 'Books, movies and digital media', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=1000&auto=format&fit=crop')
ON CONFLICT (name) DO NOTHING;

-- Insert sample data for categories
INSERT INTO categories (name, description, image_url) VALUES
  ('Headphones', 'Audio devices and headphones', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop'),
  ('Shoes', 'Footwear and shoes', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1000&auto=format&fit=crop'),
  ('Wearables', 'Smart watches and fitness trackers', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop'),
  ('Audio', 'Speakers and audio equipment', 'https://images.unsplash.com/photo-1606220588911-4a4260c1d7f1?q=80&w=1000&auto=format&fit=crop'),
  ('Gaming', 'Gaming accessories and peripherals', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000&auto=format&fit=crop'),
  ('Kitchen', 'Kitchen appliances and utensils', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop'),
  ('Furniture', 'Home and office furniture', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=1000&auto=format&fit=crop'),
  ('Beauty', 'Beauty and personal care products', 'https://images.unsplash.com/photo-1556228453-efd1f7e6a2d4?q=80&w=1000&auto=format&fit=crop')
ON CONFLICT (name) DO NOTHING;

-- Insert sample auth users
INSERT INTO auth.users (id, email, created_at) VALUES
  ('12345678-1234-1234-1234-123456789012', 'john.doe@example.com', '2026-01-06 23:54:19.972899+00'),
  ('23456789-2345-2345-2345-234567890123', 'jane.smith@example.com', '2026-01-06 23:54:19.972899+00'),
  ('34567890-3456-3456-3456-345678901234', 'mike.johnson@example.com', '2026-01-06 23:54:19.972899+00'),
  ('45678901-4567-4567-4567-456789012345', 'sarah.wilson@example.com', '2026-01-06 23:54:19.972899+00'),
  ('56789012-5678-5678-5678-567890123456', 'david.brown@example.com', '2026-01-06 23:54:19.972899+00')
ON CONFLICT DO NOTHING;

-- Insert sample profiles
INSERT INTO profiles (id, email, first_name, last_name, phone_number, address, city, country) VALUES
  ('12345678-1234-1234-1234-123456789012', 'john.doe@example.com', 'John', 'Doe', '+1234567890', '123 Main St', 'New York', 'US'),
  ('23456789-2345-2345-2345-234567890123', 'jane.smith@example.com', 'Jane', 'Smith', '+1987654321', '456 Oak Ave', 'Los Angeles', 'US'),
  ('34567890-3456-3456-3456-345678901234', 'mike.johnson@example.com', 'Mike', 'Johnson', '+1555123456', '789 Pine Rd', 'Chicago', 'US'),
  ('45678901-4567-4567-4567-456789012345', 'sarah.wilson@example.com', 'Sarah', 'Wilson', '+1555987654', '321 Elm St', 'Houston', 'US'),
  ('56789012-5678-5678-5678-567890123456', 'david.brown@example.com', 'David', 'Brown', '+1555456789', '654 Maple Dr', 'Phoenix', 'US')
ON CONFLICT (email) DO NOTHING;

-- Insert sample stores
INSERT INTO stores (owner_id, name, description, store_category_id, logo_url, banner_url, address, city, country, phone_number, email, website_url, is_active)
SELECT
  pr.id,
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
  ('12345678-1234-1234-1234-123456789012', 'TechHub Electronics', 'Your one-stop shop for the latest gadgets and electronics', 'Electronics', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2000&auto=format&fit=crop', '123 Tech St', 'Silicon Valley', 'US', '+14085551234', 'contact@techhub.com', 'https://techhub.com', true),
  ('23456789-2345-2345-2345-234567890123', 'Fashion Forward', 'Trendy clothing and accessories for every occasion', 'Fashion', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000&auto=format&fit=crop', '456 Fashion Ave', 'New York', 'US', '+12125551234', 'info@fashionforward.com', 'https://fashionforward.com', true),
  ('34567890-3456-3456-3456-345678901234', 'Home & Garden Depot', 'Everything you need for your home and garden projects', 'Home & Garden', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=2000&auto=format&fit=crop', '789 Garden Ln', 'Portland', 'US', '+15035551234', 'support@hgd.com', 'https://hgd.com', true),
  ('45678901-4567-4567-4567-456789012345', 'Sports Pro Shop', 'High-quality sports equipment and apparel', 'Sports', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2000&auto=format&fit=crop', '321 Sports Blvd', 'Denver', 'US', '+13035551234', 'sales@sportspro.com', 'https://sportspro.com', true),
  ('56789012-5678-5678-5678-567890123456', 'Gourmet Delights', 'Premium food and beverage products', 'Food & Beverage', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2000&auto=format&fit=crop', '654 Food Ct', 'San Francisco', 'US', '+14155551234', 'orders@gourmetdelights.com', 'https://gourmetdelights.com', true)
) AS s(owner_id, name, description, category_name, logo_url, banner_url, address, city, country, phone_number, email, website_url, is_active)
JOIN profiles pr ON pr.id = s.owner_id::UUID
JOIN store_categories sc ON sc.name = s.category_name
ON CONFLICT (owner_id) DO NOTHING;

-- Insert sample products
INSERT INTO products (store_id, name, description, price, image_url, tag, category_id, stock_quantity, is_active)
SELECT 
  s.id,
  p.name,
  p.description,
  p.price,
  p.image_url,
  p.tag,
  c.id,
  p.stock_quantity,
  p.is_active
FROM (VALUES
  ('TechHub Electronics', 'Noise Cancelling Headphones', '30hr Battery · Bluetooth 5.3', 129.00, 'https://plus.unsplash.com/premium_photo-1680346529160-549ad950bd1f?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'NEW', 'Headphones', 50, true),
  ('TechHub Electronics', 'Wireless Earbuds', 'Active Noise Cancellation · 24hr Battery', 99.99, 'https://images.unsplash.com/photo-1613047508032-34a0d5935d9a?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'BESTSELLER', 'Audio', 40, true),
  ('Fashion Forward', 'Running Shoes Pro', 'Lightweight · Breathable', 89.99, 'https://images.unsplash.com/photo-1709258228137-19a8c193be39?q=80&w=2011&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'SALE', 'Shoes', 30, true),
  ('Sports Pro Shop', 'Smart Fitness Watch', 'Heart Rate · Sleep Tracking', 149.00, 'https://images.unsplash.com/photo-1718309602791-8f3cc83840b7?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', NULL, 'Wearables', 25, true),
  ('Gourmet Delights', 'Gourmet Coffee Beans', 'Premium Arabica Blend · 1lb', 24.99, 'https://images.unsplash.com/photo-1459741336876-4e27c0679a3d?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'FEATURED', 'Food & Beverage', 100, true),
  ('Home & Garden Depot', 'Smart Home Speaker', '360° Sound · Voice Assistant', 179.00, 'https://images.unsplash.com/photo-1618366712010-f4ae9f7c8b3d?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', NULL, 'Audio', 20, true),
  ('Bookworm Paradise', 'Bestselling Novel Collection', '5 Popular Books Set', 49.99, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'NEW', 'Books & Media', 75, true),
  ('TechHub Electronics', 'Gaming Keyboard', 'RGB Lighting · Mechanical Switches', 79.99, 'https://images.unsplash.com/photo-1541616171-428b9f78f6f9?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'LIMITED', 'Gaming', 15, true),
  ('Home & Garden Depot', 'Professional Chef Knife Set', '6-piece Premium Kitchen Knives', 129.99, 'https://images.unsplash.com/photo-1592861948262-a2b106e0c78a?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'SALE', 'Kitchen', 45, true),
  ('Fashion Forward', 'Designer Handbag', 'Genuine Leather · Limited Edition', 199.00, 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'PREMIUM', 'Fashion', 12, true)
) AS p(store_name, name, description, price, image_url, tag, category_name, stock_quantity, is_active)
JOIN stores s ON s.name = p.store_name
JOIN categories c ON c.name = p.category_name
ON CONFLICT DO NOTHING;

-- Insert sample profiles
INSERT INTO profiles (id, email, first_name, last_name, phone_number, address, city, country) VALUES
  ('12345678-1234-1234-1234-123456789012', 'john.doe@example.com', 'John', 'Doe', '+1234567890', '123 Main St', 'New York', 'US'),
  ('23456789-2345-2345-2345-234567890123', 'jane.smith@example.com', 'Jane', 'Smith', '+1987654321', '456 Oak Ave', 'Los Angeles', 'US'),
  ('34567890-3456-3456-3456-345678901234', 'mike.johnson@example.com', 'Mike', 'Johnson', '+1555123456', '789 Pine Rd', 'Chicago', 'US'),
  ('45678901-4567-4567-4567-456789012345', 'sarah.wilson@example.com', 'Sarah', 'Wilson', '+1555987654', '321 Elm St', 'Houston', 'US'),
  ('56789012-5678-5678-5678-567890123456', 'david.brown@example.com', 'David', 'Brown', '+1555456789', '654 Maple Dr', 'Phoenix', 'US')
ON CONFLICT (email) DO NOTHING;

-- Insert sample orders
INSERT INTO orders (id, user_id, total_amount, status, delivery_address, delivery_city, delivery_country, delivery_instructions, payment_method, payment_status) VALUES
  ('10000000-0000-0000-0000-000000000001'::uuid, '12345678-1234-1234-1234-123456789012', 228.98, 'delivered', '123 Main St', 'New York', 'US', 'Leave at front door', 'credit_card', 'paid'),
  ('10000000-0000-0000-0000-000000000002'::uuid, '23456789-2345-2345-2345-234567890123', 89.99, 'pending', '456 Oak Ave', 'Los Angeles', 'US', 'Call upon arrival', 'paypal', 'pending'),
  ('10000000-0000-0000-0000-000000000003'::uuid, '34567890-3456-3456-3456-345678901234', 149.00, 'confirmed', '789 Pine Rd', 'Chicago', 'US', 'Ring doorbell twice', 'credit_card', 'paid'),
  ('10000000-0000-0000-0000-000000000004'::uuid, '45678901-4567-4567-4567-456789012345', 179.00, 'out_for_delivery', '321 Elm St', 'Houston', 'US', 'Leave with concierge', 'debit_card', 'paid'),
  ('10000000-0000-0000-0000-000000000005'::uuid, '56789012-5678-5678-5678-567890123456', 378.97, 'delivered', '654 Maple Dr', 'Phoenix', 'US', 'Do not ring bell', 'credit_card', 'paid')
ON CONFLICT DO NOTHING;

-- Insert sample order items
INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal) 
SELECT 
  o.id,
  p.id,
  p.name,
  p.price,
  oi.quantity,
  p.price * oi.quantity AS subtotal
FROM (VALUES
  ('12345678-1234-1234-1234-123456789012', 'Noise Cancelling Headphones', 2, 129.00),
  ('12345678-1234-1234-1234-123456789012', 'Wireless Earbuds', 1, 99.99),
  ('23456789-2345-2345-2345-234567890123', 'Running Shoes Pro', 1, 89.99),
  ('34567890-3456-3456-3456-345678901234', 'Smart Fitness Watch', 1, 149.00),
  ('45678901-4567-4567-4567-456789012345', 'Smart Home Speaker', 1, 179.00),
  ('56789012-5678-5678-5678-567890123456', 'Noise Cancelling Headphones', 1, 129.00),
  ('56789012-5678-5678-5678-567890123456', 'Gaming Keyboard', 1, 79.99),
  ('56789012-5678-5678-5678-567890123456', 'Gourmet Coffee Beans', 1, 24.99),
  ('56789012-5678-5678-5678-567890123456', 'Designer Handbag', 1, 144.99)
) AS oi(order_uuid, product_name, quantity, product_price)
JOIN orders o ON o.id = oi.order_uuid::UUID
JOIN products p ON p.name = oi.product_name
ON CONFLICT DO NOTHING;

-- Insert sample cart items
INSERT INTO cart_items (user_id, product_id, quantity) 
SELECT 
  pr.id,
  p.id,
  ci.quantity
FROM (VALUES
  ('12345678-1234-1234-1234-123456789012', 'Wireless Earbuds', 2),
  ('23456789-2345-2345-2345-234567890123', 'Running Shoes Pro', 1),
  ('34567890-3456-3456-3456-345678901234', 'Smart Fitness Watch', 1),
  ('45678901-4567-4567-4567-456789012345', 'Smart Home Speaker', 1)
) AS ci(user_email, product_name, quantity)
JOIN profiles pr ON pr.email = ci.user_email
JOIN products p ON p.name = ci.product_name
ON CONFLICT DO NOTHING;
