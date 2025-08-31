/*
  # Application assets table

  1. New Tables
    - `app_assets`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `type` (text, asset type)
      - `category` (text, category)
      - `file_url` (text, storage URL)
      - `file_path` (text, storage path)
      - `mime_type` (text)
      - `file_size` (integer, bytes)
      - `alt_text` (text, accessibility)
      - `description` (text, nullable)
      - `is_active` (boolean, default true)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `app_assets` table
    - Public read access
    - Admin-only write access
*/

CREATE TABLE IF NOT EXISTS app_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  type text NOT NULL CHECK (type IN ('logo', 'icon', 'image', 'document', 'video')),
  category text NOT NULL CHECK (category IN ('city', 'app', 'brand', 'ui', 'content')),
  file_url text NOT NULL,
  file_path text NOT NULL,
  mime_type text NOT NULL,
  file_size integer DEFAULT 0,
  alt_text text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE app_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "App assets are publicly viewable"
  ON app_assets
  FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Only admins can manage app assets"
  ON app_assets
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ));

-- Trigger to update updated_at
CREATE TRIGGER update_app_assets_updated_at
  BEFORE UPDATE ON app_assets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default city assets
INSERT INTO app_assets (name, type, category, file_url, file_path, mime_type, alt_text, description) VALUES
  ('bila-tserkva-logo', 'logo', 'city', 'https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=200&h=200', 'city/bila-tserkva-logo.jpg', 'image/jpeg', 'Логотип міста Біла Церква', 'Офіційний логотип міста Біла Церква'),
  ('bila-tserkva-coat-of-arms', 'logo', 'city', 'https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=150&h=150', 'city/coat-of-arms.jpg', 'image/jpeg', 'Герб Білої Церкви', 'Офіційний герб міста Біла Церква'),
  ('mars-platform-logo', 'logo', 'app', 'https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=100&h=100', 'app/mars-logo.jpg', 'image/jpeg', 'Логотип MARS Platform', 'Логотип платформи MARS'),
  ('app-icon', 'icon', 'app', 'https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=64&h=64', 'app/icon.jpg', 'image/jpeg', 'Іконка додатку', 'Іконка мобільного додатку MARS')
ON CONFLICT (name) DO NOTHING;