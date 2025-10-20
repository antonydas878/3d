import { useEffect, useState } from 'react';
import { useAuthStore } from './store/authStore';
import { useModelStore } from './store/modelStore';
import AuthForm from './components/AuthForm';
import Navbar from './components/Navbar';
import UploadPanel from './components/UploadPanel';
import ModelViewer from './components/ModelViewer';
import HistoryPanel from './components/HistoryPanel';
import { Loader2 } from 'lucide-react';

type Tab = 'upload' | 'viewer' | 'history';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const { user, loading, initialize } = useAuthStore();
  const { fetchModels } = useModelStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (user) {
      fetchModels(user.id);
    }
  }, [user, fetchModels]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  const handleUploadComplete = () => {
    setActiveTab('viewer');
  };

  const handleViewModel = () => {
    setActiveTab('viewer');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-hidden">
        {activeTab === 'upload' && (
          <div className="h-full overflow-y-auto">
            <UploadPanel onUploadComplete={handleUploadComplete} />
          </div>
        )}

        {activeTab === 'viewer' && (
          <div className="h-full">
            <ModelViewer />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="h-full overflow-y-auto">
            <HistoryPanel onViewModel={handleViewModel} />
          </div>
        )}
      </main>
    </div>
  );
}
