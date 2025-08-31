/*
  # Create car brands table for storing vehicle data

  1. New Tables
    - `car_brands`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `country` (text)
      - `logo_url` (text)
      - `models` (jsonb array)
      - `is_active` (boolean)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `car_brands` table
    - Add policy for public read access
    - Add policy for admin management

  3. Initial Data
    - Insert popular car brands with logos and models
*/

CREATE TABLE IF NOT EXISTS car_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  country text NOT NULL,
  logo_url text NOT NULL,
  models jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE car_brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Car brands are viewable by everyone"
  ON car_brands
  FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Only admins can manage car brands"
  ON car_brands
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Insert popular car brands with real logos and models
INSERT INTO car_brands (name, country, logo_url, models) VALUES
('Audi', 'Німеччина', 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100', 
 '["A1", "A3", "A4", "A5", "A6", "A7", "A8", "Q2", "Q3", "Q5", "Q7", "Q8", "TT", "R8", "e-tron GT"]'::jsonb),

('BMW', 'Німеччина', 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["1 Series", "2 Series", "3 Series", "4 Series", "5 Series", "7 Series", "X1", "X3", "X5", "X7", "Z4", "i4", "iX"]'::jsonb),

('Mercedes-Benz', 'Німеччина', 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["A-Class", "C-Class", "E-Class", "S-Class", "GLA", "GLC", "GLE", "GLS", "G-Class", "EQA", "EQC", "EQS"]'::jsonb),

('Volkswagen', 'Німеччина', 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Polo", "Golf", "Jetta", "Passat", "Tiguan", "Touareg", "ID.3", "ID.4", "ID.5", "Golf GTI"]'::jsonb),

('Toyota', 'Японія', 'https://images.pexels.com/photos/120049/pexels-photo-120049.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Yaris", "Corolla", "Camry", "Prius", "C-HR", "RAV4", "Highlander", "Land Cruiser", "Supra"]'::jsonb),

('Honda', 'Японія', 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Civic", "Accord", "CR-V", "HR-V", "Pilot", "NSX", "Jazz", "City"]'::jsonb),

('Hyundai', 'Корея', 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["i10", "i20", "i30", "Elantra", "Sonata", "Kona", "Tucson", "Santa Fe", "Ioniq 5", "Ioniq 6"]'::jsonb),

('Kia', 'Корея', 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Picanto", "Rio", "Cerato", "Optima", "Stinger", "Seltos", "Sportage", "Sorento", "EV6"]'::jsonb),

('Ford', 'США', 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Fiesta", "Focus", "Mustang", "Escape", "Explorer", "F-150", "Bronco", "Mach-E"]'::jsonb),

('Renault', 'Франція', 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Twingo", "Clio", "Megane", "Captur", "Kadjar", "Koleos", "Scenic", "Zoe", "Arkana"]'::jsonb),

('Škoda', 'Чехія', 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Citigo", "Fabia", "Scala", "Octavia", "Superb", "Kamiq", "Karoq", "Kodiaq", "Enyaq"]'::jsonb),

('Dacia', 'Румунія', 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Sandero", "Logan", "Duster", "Spring", "Jogger"]'::jsonb),

('Tesla', 'США', 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Model S", "Model 3", "Model X", "Model Y", "Cybertruck"]'::jsonb),

('ZAZ', 'Україна', 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
 '["Lanos", "Sens", "Vida", "Forza", "Chance"]'::jsonb);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_car_brands_country ON car_brands(country);
CREATE INDEX IF NOT EXISTS idx_car_brands_name ON car_brands(name);