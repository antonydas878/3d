import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Model = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  file_url: string;
  file_type: 'gltf' | 'glb' | 'obj';
  file_size: number;
  thumbnail_url: string | null;
  current_version: number;
  created_at: string;
  updated_at: string;
};

export type ModelVersion = {
  id: string;
  model_id: string;
  version_number: number;
  file_url: string;
  changes_description: string | null;
  created_by: string | null;
  created_at: string;
};

export type Comment = {
  id: string;
  model_id: string;
  version_id: string | null;
  user_id: string;
  content: string;
  position_x: number | null;
  position_y: number | null;
  position_z: number | null;
  is_resolved: boolean;
  created_at: string;
  updated_at: string;
};
