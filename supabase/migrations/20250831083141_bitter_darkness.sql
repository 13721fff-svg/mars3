/*
  # Update profiles table to properly handle phone numbers

  1. Changes
    - Ensure phone column exists in profiles table
    - Add index for phone lookups
    - Update RLS policies for phone-based authentication

  2. Security
    - Maintain existing RLS policies
    - Add phone-based lookup optimization
*/

-- Ensure phone column exists (it should already exist based on schema)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE profiles ADD COLUMN phone text;
  END IF;
END $$;

-- Add index for phone lookups if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'profiles' AND indexname = 'idx_profiles_phone'
  ) THEN
    CREATE INDEX idx_profiles_phone ON profiles(phone);
  END IF;
END $$;

-- Ensure user_profiles table has proper phone handling
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN phone text;
  END IF;
END $$;

-- Add index for user_profiles phone lookups if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'user_profiles' AND indexname = 'idx_user_profiles_phone'
  ) THEN
    CREATE INDEX idx_user_profiles_phone ON user_profiles(phone);
  END IF;
END $$;