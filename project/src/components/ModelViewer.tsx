import { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Stage } from '@react-three/drei';
import { Model3D } from './Model3D';
import { useModelStore } from '../store/modelStore';
import { Loader2, Grid3x3, Lightbulb, Eye, Maximize2, Upload } from 'lucide-react';
import CommentsSidebar from './CommentsSidebar';

export default function ModelViewer() {
  const { models, currentModel, setCurrentModel } = useModelStore();
  const [showGrid, setShowGrid] = useState(true);
  const [lighting, setLighting] = useState<'studio' | 'sunset' | 'warehouse'>('studio');
  const [showComments, setShowComments] = useState(true);

  useEffect(() => {
    if (models.length > 0 && !currentModel) {
      setCurrentModel(models[0]);
    }
  }, [models, currentModel, setCurrentModel]);

  if (models.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400">
        <div className="text-center">
          <Upload className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No models uploaded yet</p>
          <p className="text-sm mt-2">Upload a model to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <select
            value={currentModel?.id || ''}
            onChange={(e) => {
              const model = models.find((m) => m.id === e.target.value);
              if (model) setCurrentModel(model);
            }}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>

          {currentModel && (
            <div className="text-slate-400 text-sm">
              Version {currentModel.current_version} • {currentModel.file_type.toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`p-2 rounded-lg transition-colors ${
              showGrid ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Toggle Grid"
          >
            <Grid3x3 className="w-5 h-5" />
          </button>

          <select
            value={lighting}
            onChange={(e) => setLighting(e.target.value as any)}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Lighting"
          >
            <option value="studio">Studio</option>
            <option value="sunset">Sunset</option>
            <option value="warehouse">Warehouse</option>
          </select>

          <button
            onClick={() => setShowComments(!showComments)}
            className={`p-2 rounded-lg transition-colors ${
              showComments ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Toggle Comments"
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex relative">
        <div className="flex-1 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
          <Canvas shadows>
            <PerspectiveCamera makeDefault position={[0, 0, 5]} />
            <OrbitControls
              enablePan
              enableZoom
              enableRotate
              minDistance={1}
              maxDistance={20}
            />

            {showGrid && (
              <gridHelper args={[10, 10, '#334155', '#1e293b']} />
            )}

            <Suspense fallback={null}>
              <Environment preset={lighting} />
              {currentModel && (
                <Stage intensity={0.5} environment={null}>
                  <Model3D url={currentModel.file_url} />
                </Stage>
              )}
            </Suspense>

            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          </Canvas>

          {!currentModel && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
            </div>
          )}
        </div>

        {showComments && currentModel && (
          <CommentsSidebar modelId={currentModel.id} />
        )}
      </div>
    </div>
  );
}
