
import React from 'react';
import { AppMode, UserProfile } from '../types';
import { 
  LayoutDashboard, 
  Workflow, 
  MessageSquareText, 
  Image as ImageIcon, 
  Mic, 
  Settings,
  CircleHelp,
  X,
  UserCircle
} from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  onCloseMobile?: () => void;
  userProfile: UserProfile;
  onOpenProfile: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode, onCloseMobile, userProfile, onOpenProfile }) => {
  const navItems = [
    { mode: AppMode.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
    { mode: AppMode.PROCESS_MINER, icon: Workflow, label: 'Process Miner' },
    { mode: AppMode.CHAT, icon: MessageSquareText, label: 'AI Chatbot' },
    { mode: AppMode.IMAGE_STUDIO, icon: ImageIcon, label: 'Image Studio' },
    { mode: AppMode.LIVE_VOICE, icon: Mic, label: 'Live Voice' },
  ];

  const handleModeChange = (mode: AppMode) => {
    setMode(mode);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-full shadow-xl relative">
      {/* Mobile Close Button */}
      <button 
        onClick={onCloseMobile} 
        className="md:hidden absolute top-4 right-4 text-slate-400 hover:text-white"
      >
        <X size={24} />
      </button>

      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
          ProcessFlow AI
        </h1>
        <p className="text-xs text-slate-400 mt-1">BPMN & APQC Mining</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.mode}
            onClick={() => handleModeChange(item.mode)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentMode === item.mode
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} className="shrink-0" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 shrink-0 space-y-2">
        <button 
          onClick={onOpenProfile}
          className="w-full flex items-center gap-3 px-4 py-3 bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white transition-all rounded-lg border border-slate-700/50 mb-4"
        >
          <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold shrink-0">
            {userProfile.name.charAt(0) || <UserCircle size={20} />}
          </div>
          <div className="text-left overflow-hidden">
            <p className="text-xs font-bold truncate">{userProfile.name || 'User Profile'}</p>
            <p className="text-[10px] text-slate-500 truncate">{userProfile.role || 'Setup Role'}</p>
          </div>
        </button>

        <button 
          onClick={() => handleModeChange(AppMode.HELP)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
             currentMode === AppMode.HELP
             ? 'bg-slate-800 text-white'
             : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <CircleHelp size={20} className="shrink-0" />
          <span>Help & Docs</span>
        </button>

        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors rounded-lg">
          <Settings size={20} className="shrink-0" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
