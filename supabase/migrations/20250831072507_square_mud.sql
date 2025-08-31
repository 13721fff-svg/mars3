/*
  # МАРС Platform Complete Database Schema

  1. New Tables
    - `user_profiles` - Розширені профілі користувачів з ролями
    - `transport_tickets` - QR-квитки для транспорту
    - `parking_payments` - Оплата паркування
    - `utility_bills` - Комунальні рахунки
    - `map_locations` - Локації на карті міста
    - `petitions` - Електронні петиції
    - `petition_votes` - Голоси за петиції
    - `platform_modules` - Конфігурація модулів платформи
    - `notifications` - Push-сповіщення
    - `payment_transactions` - Історія платежів

  2. Security
    - Увімкнено RLS для всіх таблиць
    - Політики доступу для аутентифікованих користувачів
    - Адмін-права для управління контентом

  3. Features
    - Багатомовність готова для інтеграції
    - QR-коди для транспортних квитків
    - Геолокація для карти міста
    - Система голосування за петиції
    - Push-сповіщення
*/

-- Розширені профілі користувачів
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  role text DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  avatar_url text,
  phone text,
  language text DEFAULT 'ua' CHECK (language IN ('ua', 'en')),
  push_token text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Public profiles are viewable by everyone"
  ON user_profiles FOR SELECT
  USING (true);

-- Транспортні квитки
CREATE TABLE IF NOT EXISTS transport_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('bus', 'metro', 'tram')),
  price decimal(10,2) NOT NULL DEFAULT 0,
  qr_code text NOT NULL,
  expires_at timestamptz NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired', 'used')),
  route_info text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transport_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own tickets"
  ON transport_tickets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tickets"
  ON transport_tickets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Оплата паркування
CREATE TABLE IF NOT EXISTS parking_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  zone text NOT NULL,
  license_plate text NOT NULL,
  duration_hours integer NOT NULL DEFAULT 1,
  amount decimal(10,2) NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired')),
  location_lat decimal(10,8),
  location_lng decimal(11,8),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE parking_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own parking payments"
  ON parking_payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own parking payments"
  ON parking_payments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Комунальні рахунки
CREATE TABLE IF NOT EXISTS utility_bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('electricity', 'gas', 'water', 'heating')),
  amount decimal(10,2) NOT NULL DEFAULT 0,
  due_date date NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  account_number text NOT NULL,
  last_reading text,
  reading_date date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE utility_bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own utility bills"
  ON utility_bills FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own utility bills"
  ON utility_bills FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Локації на карті
CREATE TABLE IF NOT EXISTS map_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('shelter', 'cnap', 'hospital', 'school', 'parking', 'transport_stop')),
  latitude decimal(10,8) NOT NULL,
  longitude decimal(11,8) NOT NULL,
  address text NOT NULL,
  description text,
  phone text,
  working_hours text,
  website text,
  capacity integer,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE map_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Map locations are viewable by everyone"
  ON map_locations FOR SELECT
  USING (true);

CREATE POLICY "Only admins can manage map locations"
  ON map_locations FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Петиції
CREATE TABLE IF NOT EXISTS petitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  votes_count integer DEFAULT 0,
  target_votes integer NOT NULL DEFAULT 1000,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'rejected')),
  category text NOT NULL,
  deadline date NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE petitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Petitions are viewable by everyone"
  ON petitions FOR SELECT
  USING (true);

CREATE POLICY "Users can create petitions"
  ON petitions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update own petitions"
  ON petitions FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id);

-- Голоси за петиції
CREATE TABLE IF NOT EXISTS petition_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  petition_id uuid REFERENCES petitions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(petition_id, user_id)
);

ALTER TABLE petition_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all votes"
  ON petition_votes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can vote on petitions"
  ON petition_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Модулі платформи
CREATE TABLE IF NOT EXISTS platform_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text NOT NULL,
  color text NOT NULL,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  description text,
  features jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE platform_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Modules are viewable by everyone"
  ON platform_modules FOR SELECT
  USING (true);

CREATE POLICY "Only admins can manage modules"
  ON platform_modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Сповіщення
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info' CHECK (type IN ('info', 'warning', 'error', 'success')),
  is_read boolean DEFAULT false,
  module text,
  action_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Історія платежів
CREATE TABLE IF NOT EXISTS payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('transport', 'parking', 'utility')),
  reference_id uuid,
  amount decimal(10,2) NOT NULL DEFAULT 0,
  currency text DEFAULT 'UAH',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method text,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own transactions"
  ON payment_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own transactions"
  ON payment_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Тригери для автоматичного оновлення timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_petitions_updated_at
  BEFORE UPDATE ON petitions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Функція для оновлення лічильника голосів у петиціях
CREATE OR REPLACE FUNCTION update_petition_votes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE petitions 
    SET votes_count = votes_count + 1 
    WHERE id = NEW.petition_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE petitions 
    SET votes_count = votes_count - 1 
    WHERE id = OLD.petition_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER petition_votes_count_trigger
  AFTER INSERT OR DELETE ON petition_votes
  FOR EACH ROW EXECUTE FUNCTION update_petition_votes_count();

-- Початкові дані для модулів платформи
INSERT INTO platform_modules (name, slug, icon, color, order_index, description) VALUES
  ('Транспорт', 'transport', 'Bus', 'from-green-500 to-green-600', 1, 'QR-квитки, оплата паркування, розклад транспорту'),
  ('Комунальні платежі', 'utilities', 'CreditCard', 'from-orange-500 to-orange-600', 2, 'Сплата комунальних послуг, показники лічильників'),
  ('Карта міста', 'map', 'Map', 'from-red-500 to-red-600', 3, 'Укриття, ЦНАПи, лікарні та інші важливі локації'),
  ('Петиції', 'petitions', 'FileText', 'from-purple-500 to-purple-600', 4, 'Електронні петиції, голосування, громадські ініціативи')
ON CONFLICT (slug) DO NOTHING;

-- Початкові дані для локацій
INSERT INTO map_locations (name, type, latitude, longitude, address, description, phone, working_hours, capacity) VALUES
  ('Укриття №1 - Центральний район', 'shelter', 50.4501, 30.5234, 'вул. Хрещатик, 10', 'Підземний перехід, вмісткість 200 осіб', '+380441234567', '24/7', 200),
  ('ЦНАП Шевченківський', 'cnap', 50.4485, 30.5203, 'вул. Володимирська, 15', 'Центр надання адміністративних послуг', '+380442345678', '8:00-17:00', 50),
  ('Лікарня №5', 'hospital', 50.4455, 30.5289, 'вул. Лесі Українки, 25', 'Багатопрофільна клініка з відділенням екстреної допомоги', '+380443456789', '24/7', 300),
  ('Школа №42', 'school', 50.4398, 30.5254, 'вул. Саксаганського, 32', 'Загальноосвітня школа І-ІІІ ступенів', '+380444567890', '8:00-15:00', 500),
  ('Паркінг "Центральний"', 'parking', 50.4503, 30.5216, 'площа Незалежності, 1', 'Підземний паркінг, 300 місць', '+380445678901', '24/7', 300),
  ('Метро "Майдан Незалежності"', 'transport_stop', 50.4504, 30.5218, 'площа Незалежності', 'Станція метро червоної лінії', '+380446789012', '5:30-24:00', 1000)
ON CONFLICT DO NOTHING;

-- Тестові петиції
INSERT INTO petitions (title, description, author_id, target_votes, status, category, deadline) VALUES
  ('Будівництво нової дитячої площадки в парку Шевченка', 'Пропонуємо облаштувати сучасну дитячу площадку з безпечним покриттям та сучасними ігровими елементами для дітей різного віку.', (SELECT id FROM auth.users LIMIT 1), 1500, 'active', 'Благоустрій', '2025-03-15'),
  ('Встановлення додаткових світлофорів на вул. Сагайдачного', 'Необхідно встановити світлофори на перехресті вул. Сагайдачного та Контрактової площі для безпеки пішоходів.', (SELECT id FROM auth.users LIMIT 1), 1000, 'active', 'Безпека', '2025-02-28')
ON CONFLICT DO NOTHING;

-- Індекси для оптимізації
CREATE INDEX IF NOT EXISTS idx_transport_tickets_user_id ON transport_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_transport_tickets_status ON transport_tickets(status);
CREATE INDEX IF NOT EXISTS idx_parking_payments_user_id ON parking_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_parking_payments_expires_at ON parking_payments(expires_at);
CREATE INDEX IF NOT EXISTS idx_utility_bills_user_id ON utility_bills(user_id);
CREATE INDEX IF NOT EXISTS idx_utility_bills_due_date ON utility_bills(due_date);
CREATE INDEX IF NOT EXISTS idx_map_locations_type ON map_locations(type);
CREATE INDEX IF NOT EXISTS idx_petitions_status ON petitions(status);
CREATE INDEX IF NOT EXISTS idx_petition_votes_petition_id ON petition_votes(petition_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);