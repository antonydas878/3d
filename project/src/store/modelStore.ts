import { create } from 'zustand';
import { supabase, Model, ModelVersion, Comment } from '../lib/supabase';

interface ModelState {
  models: Model[];
  currentModel: Model | null;
  versions: ModelVersion[];
  comments: Comment[];
  loading: boolean;
  fetchModels: (userId: string) => Promise<void>;
  uploadModel: (userId: string, file: File, name: string, description?: string) => Promise<Model>;
  setCurrentModel: (model: Model | null) => Promise<void>;
  fetchVersions: (modelId: string) => Promise<void>;
  createVersion: (modelId: string, file: File, description: string) => Promise<void>;
  fetchComments: (modelId: string) => Promise<void>;
  addComment: (modelId: string, userId: string, content: string, position?: [number, number, number]) => Promise<void>;
  toggleCommentResolved: (commentId: string, resolved: boolean) => Promise<void>;
  deleteModel: (modelId: string) => Promise<void>;
}

export const useModelStore = create<ModelState>((set, get) => ({
  models: [],
  currentModel: null,
  versions: [],
  comments: [],
  loading: false,

  fetchModels: async (userId: string) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('models')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ models: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching models:', error);
      set({ loading: false });
    }
  },

  uploadModel: async (userId: string, file: File, name: string, description?: string) => {
    set({ loading: true });
    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('models')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('models')
        .getPublicUrl(fileName);

      const { data: model, error: insertError } = await supabase
        .from('models')
        .insert({
          user_id: userId,
          name,
          description,
          file_url: publicUrl,
          file_type: fileExt as 'gltf' | 'glb' | 'obj',
          file_size: file.size,
          current_version: 1,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const { error: versionError } = await supabase
        .from('model_versions')
        .insert({
          model_id: model.id,
          version_number: 1,
          file_url: publicUrl,
          created_by: userId,
          changes_description: 'Initial version',
        });

      if (versionError) throw versionError;

      set({ loading: false });
      await get().fetchModels(userId);
      return model;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  setCurrentModel: async (model: Model | null) => {
    set({ currentModel: model });
    if (model) {
      await get().fetchVersions(model.id);
      await get().fetchComments(model.id);
    }
  },

  fetchVersions: async (modelId: string) => {
    const { data, error } = await supabase
      .from('model_versions')
      .select('*')
      .eq('model_id', modelId)
      .order('version_number', { ascending: false });

    if (error) throw error;
    set({ versions: data || [] });
  },

  createVersion: async (modelId: string, file: File, description: string) => {
    const { currentModel } = get();
    if (!currentModel) return;

    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const fileName = `${currentModel.user_id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('models')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('models')
      .getPublicUrl(fileName);

    const newVersion = currentModel.current_version + 1;

    const { error: versionError } = await supabase
      .from('model_versions')
      .insert({
        model_id: modelId,
        version_number: newVersion,
        file_url: publicUrl,
        created_by: currentModel.user_id,
        changes_description: description,
      });

    if (versionError) throw versionError;

    const { error: updateError } = await supabase
      .from('models')
      .update({
        current_version: newVersion,
        file_url: publicUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', modelId);

    if (updateError) throw updateError;

    await get().fetchVersions(modelId);
  },

  fetchComments: async (modelId: string) => {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('model_id', modelId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    set({ comments: data || [] });
  },

  addComment: async (modelId: string, userId: string, content: string, position?: [number, number, number]) => {
    const { error } = await supabase.from('comments').insert({
      model_id: modelId,
      user_id: userId,
      content,
      position_x: position?.[0] || null,
      position_y: position?.[1] || null,
      position_z: position?.[2] || null,
    });

    if (error) throw error;
    await get().fetchComments(modelId);
  },

  toggleCommentResolved: async (commentId: string, resolved: boolean) => {
    const { error } = await supabase
      .from('comments')
      .update({ is_resolved: resolved })
      .eq('id', commentId);

    if (error) throw error;

    const { currentModel } = get();
    if (currentModel) {
      await get().fetchComments(currentModel.id);
    }
  },

  deleteModel: async (modelId: string) => {
    const { error } = await supabase
      .from('models')
      .delete()
      .eq('id', modelId);

    if (error) throw error;

    const { models } = get();
    set({ models: models.filter(m => m.id !== modelId), currentModel: null });
  },
}));
