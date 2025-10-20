import { useState, useCallback } from 'react';
import { Upload, File, X, Loader2, Check } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useModelStore } from '../store/modelStore';

interface UploadPanelProps {
  onUploadComplete?: () => void;
}

export default function UploadPanel({ onUploadComplete }: UploadPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const { user } = useAuthStore();
  const { uploadModel } = useModelStore();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (['glb', 'gltf', 'obj'].includes(ext || '')) {
        setFile(file);
        if (!name) {
          setName(file.name.replace(/\.[^/.]+$/, ''));
        }
      }
    }
  }, [name]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFile(file);
      if (!name) {
        setName(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user || !name) return;

    setUploading(true);
    try {
      await uploadModel(user.id, file, name, description);
      setSuccess(true);
      setTimeout(() => {
        setFile(null);
        setName('');
        setDescription('');
        setSuccess(false);
        onUploadComplete?.();
      }, 1500);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload model');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
        <div className="p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Upload 3D Model</h2>

          <form onSubmit={handleUpload} className="space-y-6">
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
                dragActive
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-600 hover:border-slate-500'
              }`}
            >
              <input
                type="file"
                accept=".glb,.gltf,.obj"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploading}
              />

              {file ? (
                <div className="flex items-center justify-center gap-4">
                  <div className="bg-blue-500/20 p-4 rounded-lg">
                    <File className="w-8 h-8 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-medium">{file.name}</p>
                    <p className="text-slate-400 text-sm">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="ml-auto p-2 hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-white font-medium mb-2">
                    Drop your 3D model here
                  </p>
                  <p className="text-slate-400 text-sm">
                    or click to browse (GLB, GLTF, OBJ)
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Model Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="My awesome model"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Describe your model..."
                rows={4}
              />
            </div>

            <button
              type="submit"
              disabled={!file || !name || uploading}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Uploading...
                </>
              ) : success ? (
                <>
                  <Check className="w-5 h-5" />
                  Uploaded!
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Upload Model
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
