-- =====================================================
-- Oasis Royale - Base Tier Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- =====================================================

-- 1. PROFILES TABLE (For admin/customer login & authentication)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text DEFAULT '',
  role text DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
-- Safe helper function to check admin status without triggering infinite recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
DECLARE
  status boolean;
BEGIN
  SELECT (role = 'admin') INTO status FROM profiles WHERE id = auth.uid();
  RETURN coalesce(status, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE POLICY "profiles_select_admin" ON profiles FOR SELECT USING ( public.is_admin() );
CREATE POLICY "profiles_insert_public" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Automatic Profile Creation and Admin Promotion Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'name', ''),
    CASE 
      WHEN new.email = 'moralesmiles67000@gmail.com' THEN 'admin'
      ELSE 'customer'
    END
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution after auth signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. DISHES TABLE (For the digital menu items)
CREATE TABLE IF NOT EXISTS dishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_ar text,        -- Arabic translated name
  description text,
  description_ar text, -- Arabic translated description
  price numeric(10, 2) NOT NULL,
  category text NOT NULL,
  category_ar text,    -- Arabic translated category
  image_url text,
  model_url text,      -- URL for GLB 3D model (Android & Desktop Orbit)
  poster_url text,     -- Placeholder/poster image before 3D model loads
  ios_src text,        -- URL for USDZ 3D model (iOS QuickLook)
  is_available boolean DEFAULT true,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

-- Allow anyone (guests) to view dishes
CREATE POLICY "Dishes are viewable by everyone"
  ON dishes FOR SELECT
  USING (true);

-- Restrict edit operations to authenticated admin users only
CREATE POLICY "Dishes insertable by admin"
  ON dishes FOR INSERT
  WITH CHECK ( public.is_admin() );

CREATE POLICY "Dishes updatable by admin"
  ON dishes FOR UPDATE
  USING ( public.is_admin() );

CREATE POLICY "Dishes deletable by admin"
  ON dishes FOR DELETE
  USING ( public.is_admin() );

-- =====================================================
-- SEED DATA: Insert default item to test
-- =====================================================
INSERT INTO dishes (name, name_ar, description, description_ar, price, category, category_ar, image_url, model_url, poster_url, ios_src, is_available) VALUES
  ('Artisan Pizza', 'بيتزا أرتيزان', 'Wood-fired pizza with fresh mozzarella, basil, and San Marzano tomatoes.', 'بيتزا مخبوزة على الحطب مع الموزاريلا الطازجة، الريحان، وطماطم سان مارزانو.', 22.99, 'Main', 'الطبق الرئيسي', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600', '/models/pizza.glb', '/models/pizza-placeholder.webp', '/models/pizza.usdz', true)
ON CONFLICT DO NOTHING;
