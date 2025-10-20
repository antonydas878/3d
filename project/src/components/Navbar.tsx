import { Upload, Eye, History, LogOut, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface NavbarProps {
  activeTab: 'upload' | 'viewer' | 'history';
  onTabChange: (tab: 'upload' | 'viewer' | 'history') => void;
}

export default function Navbar({ activeTab, onTabChange }: NavbarProps) {
  const { profile, signOut } = useAuthStore();

  const tabs = [
    { id: 'upload' as const, label: 'Upload', icon: Upload },
    { id: 'viewer' as const, label: 'Viewer', icon: Eye },
    { id: 'history' as const, label: 'History', icon: History },
  ];

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg">
              <div className="w-6 h-6 relative">
                <div className="absolute inset-0 bg-white/30 rounded rotate-12"></div>
                <div className="absolute inset-0 bg-white/30 rounded -rotate-12"></div>
              </div>
            </div>
            <span className="text-xl font-bold text-white">3D Platform</span>
          </div>

          <div className="flex gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-300">
            <User className="w-4 h-4" />
            <span className="text-sm">{profile?.full_name || profile?.email}</span>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
}
