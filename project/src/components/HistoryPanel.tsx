import { useEffect, useState } from 'react';
import { Clock, Trash2, Eye, FileText, Calendar } from 'lucide-react';
import { useModelStore } from '../store/modelStore';
import { useAuthStore } from '../store/authStore';

interface HistoryPanelProps {
  onViewModel?: (modelId: string) => void;
}

export default function HistoryPanel({ onViewModel }: HistoryPanelProps) {
  const { models, versions, currentModel, fetchModels, setCurrentModel, fetchVersions, deleteModel } = useModelStore();
  const { user } = useAuthStore();
  const [selectedModelForVersions, setSelectedModelForVersions] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchModels(user.id);
    }
  }, [user, fetchModels]);

  useEffect(() => {
    if (selectedModelForVersions) {
      fetchVersions(selectedModelForVersions);
    }
  }, [selectedModelForVersions, fetchVersions]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  };

  const handleDelete = async (modelId: string) => {
    if (confirm('Are you sure you want to delete this model? This action cannot be undone.')) {
      try {
        await deleteModel(modelId);
      } catch (error) {
        console.error('Error deleting model:', error);
        alert('Failed to delete model');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Model History</h2>
        <p className="text-slate-400">View and manage all your uploaded 3D models</p>
      </div>

      {models.length === 0 ? (
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-12 text-center">
          <Clock className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No models uploaded yet</p>
          <p className="text-slate-500 text-sm mt-2">Your upload history will appear here</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {models.map((model) => (
            <div
              key={model.id}
              className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden hover:border-slate-600 transition-all duration-200"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {model.name}
                    </h3>
                    {model.description && (
                      <p className="text-slate-400 text-sm mb-3">
                        {model.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(model.created_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        {model.file_type.toUpperCase()}
                      </span>
                      <span>{formatFileSize(model.file_size)}</span>
                      <span className="text-blue-400">
                        v{model.current_version}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setCurrentModel(model);
                        onViewModel?.(model.id);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => handleDelete(model.id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() =>
                    setSelectedModelForVersions(
                      selectedModelForVersions === model.id ? null : model.id
                    )
                  }
                  className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {selectedModelForVersions === model.id
                    ? 'Hide version history'
                    : `View version history (${model.current_version} versions)`}
                </button>

                {selectedModelForVersions === model.id && (
                  <div className="mt-4 space-y-2 border-t border-slate-700 pt-4">
                    {versions.map((version) => (
                      <div
                        key={version.id}
                        className="bg-slate-900 rounded-lg p-4 border border-slate-700"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-white font-medium">
                                Version {version.version_number}
                              </span>
                              {version.version_number === model.current_version && (
                                <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                                  Current
                                </span>
                              )}
                            </div>
                            <p className="text-slate-400 text-sm">
                              {version.changes_description || 'No description'}
                            </p>
                            <p className="text-slate-500 text-xs mt-2">
                              {formatDate(version.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
