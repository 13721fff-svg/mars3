/*
  # Create storage buckets for all file types

  1. Storage Buckets
    - `avatars` - User profile photos (public)
    - `documents` - User documents (private)
    - `qr-codes` - Generated QR codes (public)
    - `petition-images` - Petition photos (public)
    - `car-logos` - Car brand logos (public)
    - `discount-cards` - Digital discount cards (private)
    - `vehicle-photos` - User vehicle photos (private)
    - `city-assets` - City logos and assets (public)
    - `app-assets` - Application assets (public)

  2. Storage Policies
    - Public buckets: readable by everyone
    - Private buckets: only by owner
    - Upload restrictions by file type and size
*/

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('documents', 'documents', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('qr-codes', 'qr-codes', true, 1048576, ARRAY['image/png', 'image/jpeg']),
  ('petition-images', 'petition-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('car-logos', 'car-logos', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('discount-cards', 'discount-cards', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('vehicle-photos', 'vehicle-photos', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('city-assets', 'city-assets', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('app-assets', 'app-assets', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars (public read, authenticated upload)
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for documents (private)
CREATE POLICY "Users can view their own documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own documents"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for QR codes (public read, system upload)
CREATE POLICY "QR codes are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'qr-codes');

CREATE POLICY "Authenticated users can upload QR codes"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'qr-codes' AND auth.role() = 'authenticated');

-- Storage policies for petition images (public)
CREATE POLICY "Petition images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'petition-images');

CREATE POLICY "Authenticated users can upload petition images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'petition-images' AND auth.role() = 'authenticated');

-- Storage policies for car logos (public)
CREATE POLICY "Car logos are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'car-logos');

CREATE POLICY "Admins can manage car logos"
  ON storage.objects FOR ALL
  USING (bucket_id = 'car-logos' AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ));

-- Storage policies for city and app assets (public)
CREATE POLICY "City assets are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'city-assets');

CREATE POLICY "App assets are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'app-assets');

CREATE POLICY "Admins can manage city assets"
  ON storage.objects FOR ALL
  USING (bucket_id = 'city-assets' AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Admins can manage app assets"
  ON storage.objects FOR ALL
  USING (bucket_id = 'app-assets' AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ));