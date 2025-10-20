/*
  # 3D Model Collaboration Platform Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `avatar_url` (text, optional)
      - `created_at` (timestamptz)
    
    - `models`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `name` (text)
      - `description` (text, optional)
      - `file_url` (text)
      - `file_type` (text) - gltf, glb, obj
      - `file_size` (bigint)
      - `thumbnail_url` (text, optional)
      - `current_version` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `model_versions`
      - `id` (uuid, primary key)
      - `model_id` (uuid, references models)
      - `version_number` (integer)
      - `file_url` (text)
      - `changes_description` (text, optional)
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamptz)
    
    - `comments`
      - `id` (uuid, primary key)
      - `model_id` (uuid, references models)
      - `version_id` (uuid, references model_versions, optional)
      - `user_id` (uuid, references profiles)
      - `content` (text)
      - `position_x` (float, optional) - 3D position
      - `position_y` (float, optional)
      - `position_z` (float, optional)
      - `is_resolved` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can read their own profile
    - Users can create/update their own profile
    - Users can create models
    - Users can read models they created or are shared with them
    - Users can update/delete their own models
    - Users can create versions for models they own
    - Users can read versions of models they have access to
    - Users can create comments on models they have access to
    - Users can read comments on models they have access to
    - Users can update/delete their own comments
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create models table
CREATE TABLE IF NOT EXISTS models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  file_url text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('gltf', 'glb', 'obj')),
  file_size bigint NOT NULL DEFAULT 0,
  thumbnail_url text,
  current_version integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE models ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own models"
  ON models FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create models"
  ON models FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own models"
  ON models FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own models"
  ON models FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create model_versions table
CREATE TABLE IF NOT EXISTS model_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid REFERENCES models(id) ON DELETE CASCADE NOT NULL,
  version_number integer NOT NULL,
  file_url text NOT NULL,
  changes_description text,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(model_id, version_number)
);

ALTER TABLE model_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view versions of own models"
  ON model_versions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM models
      WHERE models.id = model_versions.model_id
      AND models.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create versions for own models"
  ON model_versions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM models
      WHERE models.id = model_versions.model_id
      AND models.user_id = auth.uid()
    )
  );

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid REFERENCES models(id) ON DELETE CASCADE NOT NULL,
  version_id uuid REFERENCES model_versions(id) ON DELETE SET NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  position_x float,
  position_y float,
  position_z float,
  is_resolved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments on own models"
  ON comments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM models
      WHERE models.id = comments.model_id
      AND models.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create comments on own models"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM models
      WHERE models.id = comments.model_id
      AND models.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own comments"
  ON comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_models_user_id ON models(user_id);
CREATE INDEX IF NOT EXISTS idx_model_versions_model_id ON model_versions(model_id);
CREATE INDEX IF NOT EXISTS idx_comments_model_id ON comments(model_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);