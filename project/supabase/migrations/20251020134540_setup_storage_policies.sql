/*
  # Storage Policies for Models Bucket

  1. Policies
    - Authenticated users can upload files to their own folder
    - Authenticated users can read their own files
    - Authenticated users can delete their own files
    - Public read access for all model files

  2. Notes
    - Files are stored in user-specific folders: {user_id}/{filename}
    - Public access allows sharing model URLs
*/

CREATE POLICY "Users can upload own models"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'models' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can read own models"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'models' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update own models"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'models' AND
    (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'models' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete own models"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'models' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Public read access for models"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'models');
