
import React, { useState } from 'react';
import { AppMode, Project, PlanId } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import GoogleAd from './GoogleAd';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  projects: Project[];
  currentProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string) => void;
  userEmail: string;
  currentPlan: PlanId;
  onOpenSubscription: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentMode, 
  setMode, 
  projects, 
  currentProjectId, 
  onSelectProject, 
  onCreateProject,
  userEmail,
  currentPlan,
  onOpenSubscription
}) => {
  const { t, themeColor } = useLanguage();
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const accentClass = {
      blue: 'text-blue-500', purple: 'text-purple-500', green: 'text-green-500', orange: 'text-orange-500', pink: 'text-pink-500', red: 'text-red-500'
  }[themeColor];

  const navItems = [
    { mode: AppMode.CHAT, icon: 'fa-comments', label: t('nav_chat') },
    { mode: AppMode.SERVICES, icon: 'fa-th', label: t('nav_services') },
    { mode: AppMode.VIDEO, icon: 'fa-video', label: 'Veo Engine' },
    { mode: AppMode.EDITOR, icon: 'fa-film', label: 'Studio' },
    { mode: AppMode.VOICE, icon: 'fa-microphone-lines', label: 'Acoustics' },
    { mode: AppMode.SETTINGS, icon: 'fa-sliders', label: t('nav_settings') },
  ];

  const planInfo = {
      name: currentPlan === 'GOD_MODE' ? 'SUPREME' : currentPlan,
      color: currentPlan === 'GOD_MODE' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'
  };

  return (
    <div className="w-20 lg:w-72 bg-slate-950 border-r border-slate-900 flex flex-col h-full flex-shrink-0 transition-all duration-300 z-40">
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-slate-900">
        <div className="relative">
            <div className={`h-10 w-10 ${accentClass} relative z-10 flex items-center justify-center`}>
              <i className="fas fa-shield-halved text-2xl"></i>
            </div>
            <div className="absolute inset-0 bg-blue-600 blur-2xl opacity-20"></div>
        </div>
        <div className="hidden lg:flex flex-col ml-4">
             <span className="font-bold text-lg text-white tracking-tight">KNIGHT <span className={accentClass}>SHIELD</span></span>
             <span className="text-[10px] text-slate-600 uppercase tracking-widest font-black">Secure Framework</span>
        </div>
      </div>

      {/* Profile Summary */}
      <div className="hidden lg:block p-6 border-b border-slate-900">
         <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
               <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Operator State</span>
               <div className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter ${planInfo.color}`}>
                   {planInfo.name}
               </div>
            </div>
            <div className="text-xs font-mono text-slate-400 truncate mb-1">{userEmail}</div>
            <div className="flex items-center text-[10px] text-green-500 font-bold">
               <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2 animate-pulse"></span>
               Session Authenticated
            </div>
         </div>
      </div>
      
      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 custom-scrollbar flex flex-col">
        <ul className="space-y-1 px-4">
          {navItems.map((item) => (
            <li key={item.mode}>
              <button
                onClick={() => setMode(item.mode)}
                className={`w-full flex items-center justify-center lg:justify-start px-4 py-3.5 rounded-2xl transition-all ${
                  currentMode === item.mode
                    ? `bg-slate-900 ${accentClass} shadow-xl border border-slate-800`
                    : 'text-slate-500 hover:bg-slate-900/50 hover:text-slate-300'
                }`}
              >
                <i className={`fas ${item.icon} text-lg lg:mr-4 ${currentMode === item.mode ? accentClass : 'opacity-50'}`}></i>
                <span className="hidden lg:block font-bold text-sm tracking-tight">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-auto px-6 pb-6 pt-4">
            <button 
                onClick={onOpenSubscription}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black py-4 rounded-2xl border border-slate-800 shadow-xl transition-all transform active:scale-95 uppercase tracking-widest"
            >
                <i className="fas fa-crown mr-2 text-yellow-500"></i>
                <span className="hidden lg:inline">Upgrade Clearance</span>
            </button>
        </div>
      </nav>

      {/* Technical Credits Footer */}
      <div className="p-6 border-t border-slate-900 bg-slate-950">
         <div className="hidden lg:block space-y-4">
            <div className="bg-slate-900/30 p-4 rounded-2xl border border-slate-800/50">
                <div className="space-y-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    <p className="flex items-center"><i className="fab fa-google mr-3 text-slate-700"></i> Powered by Google</p>
                    <p className="flex items-center"><i className="fas fa-microchip mr-3 text-slate-700"></i> Google Gemini AI</p>
                    <p className="flex items-center"><i className="fas fa-cloud mr-3 text-slate-700"></i> Google Cloud Platform</p>
                    <p className="flex items-center text-blue-500 font-black mt-4 pt-4 border-t border-slate-900">
                        <i className="fas fa-user-tie mr-3"></i>
                        Architect: Oliver Rojo
                    </p>
                </div>
            </div>
         </div>
         <div className="lg:hidden flex justify-center text-slate-700">
             <i className="fas fa-shield-halved"></i>
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
