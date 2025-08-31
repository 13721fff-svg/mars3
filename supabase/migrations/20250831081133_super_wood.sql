/*
  # Оновлення системи аутентифікації для телефонів

  1. Оновлення таблиць
    - Оновлення `profiles` для роботи з телефонами
    - Додавання індексів для швидкого пошуку
  
  2. Безпека
    - Оновлення RLS політик для телефонної аутентифікації
    - Політики для створення та оновлення профілів
  
  3. Функції
    - Функція для створення профілю при реєстрації
    - Автоматичне створення профілю для нових користувачів
*/

-- Оновлюємо таблицю profiles для роботи з телефонами
ALTER TABLE profiles 
DROP CONSTRAINT IF EXISTS profiles_email_key;

-- Додаємо унікальний індекс для телефону
CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_key ON profiles(phone) WHERE phone IS NOT NULL;

-- Оновлюємо RLS політики для profiles
DROP POLICY IF EXISTS "Пользователи могут создавать свой" ON profiles;
DROP POLICY IF EXISTS "Пользователи могут просматривать " ON profiles;
DROP POLICY IF EXISTS "Пользователи могут обновлять свой" ON profiles;
DROP POLICY IF EXISTS "Пользователи могут обновлять SMS ко" ON profiles;

CREATE POLICY "Users can create own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Функція для створення профілю при реєстрації
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, phone, full_name)
  VALUES (
    new.id,
    new.email,
    new.phone,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone', 'Користувач')
  );
  
  -- Створюємо профіль користувача
  INSERT INTO public.user_profiles (id, full_name, phone)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone', 'Користувач'),
    new.phone
  );
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Тригер для автоматичного створення профілю
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();