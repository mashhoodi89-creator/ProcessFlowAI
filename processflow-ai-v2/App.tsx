import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ProcessMiner from './components/ProcessMiner';
import ChatInterface from './components/ChatInterface';
import ImageStudio from './components/ImageStudio';
import LiveVoice from './components/LiveVoice';
import HelpSection from './components/HelpSection';
import { AppMode, UserProfile, INDUSTRIES } from './types';
import { LayoutDashboard, Workflow, Mic, Image as ImageIcon, Menu, CircleHelp, Key, User, X, Save, CheckCircle2 } from 'lucide-react';

const USER_PROFILE_KEY = 'processflow_user_profile_v1';

const Dashboard: React.FC<{ setMode: (m: AppMode) => void, userProfile: UserProfile }> = ({ setMode, userProfile }) => (
  <div className="p-4 md:p-8 h-full overflow-y-auto">
     <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 gap-4">
        <div>
           <h1 className="text-2xl md:text-4xl font-bold text-slate-800 mb-2">Welcome back, {userProfile.name.split(' ')[0] || 'Doc'}!</h1>
           <p className="text-slate-600 text-base md:text-lg">Your intelligent suite for process discovery.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
           <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
              {userProfile.name.charAt(0) || 'U'}
           </div>
           <div>
              <p className="text-xs font-bold text-slate-800">{userProfile.role}</p>
              <p className="text-[10px] text-slate-400">{userProfile.industry}</p>
           </div>
        </div>
     </div>
     
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 pb-20 md:pb-0">
        <div onClick={() => setMode(AppMode.PROCESS_MINER)} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer group active:scale-95 duration-150">
           <div className="h-12 w-12 md:h-14 md:w-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform">
              <Workflow className="text-blue-600 w-6 h-6 md:w-8 md:h-8" />
           </div>
           <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3">Process Mining</h3>
           <p className="text-slate-500 text-sm md:text-base leading-relaxed">Convert unstructured descriptions into comprehensive APQC & BPMN booklets using advanced reasoning.</p>
        </div>
        
        <div onClick={() => setMode(AppMode.LIVE_VOICE)} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-indigo-300 transition-all cursor-pointer group active:scale-95 duration-150">
            <div className="h-12 w-12 md:h-14 md:w-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform">
                <Mic className="text-indigo-600 w-6 h-6 md:w-8 md:h-8" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3">Live Consultant</h3>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed">Discuss your business challenges in real-time with our Gemini-powered voice consultant.</p>
        </div>

        <div onClick={() => setMode(AppMode.IMAGE_STUDIO)} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-purple-300 transition-all cursor-pointer group active:scale-95 duration-150">
            <div className="h-12 w-12 md:h-14 md:w-14 bg-purple-100 rounded-xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform">
                <ImageIcon className="text-purple-600 w-6 h-6 md:w-8 md:h-8" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3">Image Studio</h3>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed">Visualize processes with high-fidelity diagrams or analyze existing BPMN charts.</p>
        </div>

        <div onClick={() => setMode(AppMode.HELP)} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-green-300 transition-all cursor-pointer group active:scale-95 duration-150">
            <div className="h-12 w-12 md:h-14 md:w-14 bg-green-100 rounded-xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform">
                <CircleHelp className="text-green-600 w-6 h-6 md:w-8 md:h-8" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3">Help & Docs</h3>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed">Learn how to use each feature with step-by-step guides and examples.</p>
        </div>
     </div>
  </div>
);

const ProfileModal: React.FC<{ isOpen: boolean, onClose: () => void, profile: UserProfile, onSave: (p: UserProfile) => void }> = ({ isOpen, onClose, profile, onSave }) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [justSaved, setJustSaved] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setJustSaved(true);
    setTimeout(() => {
       setJustSaved(false);
       onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="bg-indigo-600 p-8 text-white relative">
          <button onClick={onClose} className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors">
            <X size={24} />
          </button>
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center text-white">
              <User size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">User Profile</h2>
              <p className="text-indigo-100 text-sm">Personalize your AI experience</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
              <input 
                type="text" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. John Doe"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Current Role</label>
              <input 
                type="text" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                placeholder="e.g. Process Engineer"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Industry</label>
              <select 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={formData.industry}
                onChange={e => setFormData({...formData, industry: e.target.value})}
              >
                {INDUSTRIES.map(ind => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Expertise Level</label>
              <select 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={formData.expertiseLevel}
                onChange={e => setFormData({...formData, expertiseLevel: e.target.value as any})}
              >
                <option value="Junior">Junior</option>
                <option value="Senior">Senior</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          </div>
          
          <button 
            type="submit" 
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg ${justSaved ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'}`}
          >
            {justSaved ? (
              <><CheckCircle2 size={20} /> Settings Saved</>
            ) : (
              <><Save size={20} /> Save Preferences</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [visualizePrompt, setVisualizePrompt] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);

  // User Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Business Analyst',
    role: 'Process Consultant',
    industry: 'Manufacturing',
    expertiseLevel: 'Senior',
    preferredLanguage: 'en'
  });

  useEffect(() => {
    // Initial check for API key selection
    const checkApiKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    };
    checkApiKey();

    // Load User Profile
    const savedProfile = localStorage.getItem(USER_PROFILE_KEY);
    if (savedProfile) {
      try {
        setUserProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error("Profile load failed", e);
      }
    }
  }, []);

  const handleSaveProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(newProfile));
  };

  const handleSelectKey = async () => {
    // Open selection dialog
    await (window as any).aistudio.openSelectKey();
    // Assume selection was successful to proceed to the app as per guidelines
    setHasApiKey(true);
  };

  const handleVisualize = (prompt: string) => {
    setVisualizePrompt(prompt);
    setCurrentMode(AppMode.IMAGE_STUDIO);
  };

  const renderContent = () => {
    switch (currentMode) {
      case AppMode.PROCESS_MINER:
        return <ProcessMiner onVisualize={handleVisualize} userProfile={userProfile} />;
      case AppMode.CHAT:
        return <ChatInterface />;
      case AppMode.IMAGE_STUDIO:
        return <ImageStudio initialPrompt={visualizePrompt} />;
      case AppMode.LIVE_VOICE:
        return <LiveVoice />;
      case AppMode.HELP:
        return <HelpSection />;
      case AppMode.DASHBOARD:
      default:
        return <Dashboard setMode={setCurrentMode} userProfile={userProfile} />;
    }
  };

  // Setup required screen if API key is not yet selected
  if (hasApiKey === false) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900 text-white p-6">
        <div className="max-w-md w-full bg-slate-800 p-8 rounded-3xl shadow-2xl border border-slate-700 text-center">
          <div className="w-20 h-20 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-400">
            <Key size={40} />
          </div>
          <h1 className="text-3xl font-bold mb-4">API Key Required</h1>
          <p className="text-slate-400 mb-8 leading-relaxed">
            ProcessFlow AI utilizes Gemini 3 Pro models. To proceed, please select an API key from a paid Google Cloud project.
          </p>
          <button 
            onClick={handleSelectKey}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold transition-all shadow-xl shadow-indigo-900/40 flex items-center justify-center gap-3"
          >
            <Key size={20} />
            Select API Key
          </button>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noreferrer"
            className="block mt-6 text-xs text-indigo-400 hover:text-indigo-300 transition-colors underline"
          >
            Learn more about Gemini API billing
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 z-30 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar 
          currentMode={currentMode} 
          setMode={setCurrentMode} 
          onCloseMobile={() => setIsSidebarOpen(false)} 
          userProfile={userProfile}
          onOpenProfile={() => setIsProfileOpen(true)}
        />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 w-full">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-3">
             <button onClick={() => setIsSidebarOpen(true)} className="p-1 rounded-md text-slate-600 hover:bg-slate-100">
               <Menu size={24} />
             </button>
             <h1 className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
               ProcessFlow AI
             </h1>
          </div>
          <button onClick={() => setIsProfileOpen(true)} className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-xs">
            {userProfile.name.charAt(0)}
          </button>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-hidden relative">
          {hasApiKey !== null && renderContent()}
        </div>
      </main>

      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
        profile={userProfile} 
        onSave={handleSaveProfile} 
      />
    </div>
  );
};

export default App;