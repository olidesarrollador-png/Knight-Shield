import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import VideoStudio from './components/VideoStudio';
import VideoEditor from './components/VideoEditor';
import PostCreator from './components/PostCreator';
import VoiceStudio from './components/VoiceStudio';
import SecurityGate from './components/SecurityGate';
import SubscriptionModal from './components/SubscriptionModal';
import LocaleSelector from './components/LocaleSelector';
import SettingsView from './components/SettingsView';
import StickyAdBanner from './components/StickyAdBanner';
import ServicesHub from './components/ServicesHub';
import GoogleAd from './components/GoogleAd';
import { LanguageProvider } from './contexts/LanguageContext';
import { AppMode, Project, PlanId } from './types';

const MainApp: React.FC<{ 
    initialLocale: { country: string, language: string, languageCode: string } | null,
    onLocaleComplete: (c: string, l: string, lc: string) => void 
}> = ({ initialLocale, onLocaleComplete }) => {
  const [mode, setMode] = useState<AppMode>(AppMode.CHAT);
  const [isVerified, setIsVerified] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string>('');
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<PlanId>('GO');

  const handleVerification = (email: string) => {
    setUserEmail(email);
    setIsVerified(true);
    const savedProjects = localStorage.getItem(`gemini_projects_${email}`);
    if (savedProjects) {
        const parsed = JSON.parse(savedProjects);
        setProjects(parsed);
        if (parsed.length > 0) setCurrentProjectId(parsed[0].id);
        else createDefaultProject(email);
    } else createDefaultProject(email);

    const savedPlan = localStorage.getItem(`gemini_plan_${email}`);
    if (savedPlan) setCurrentPlan(savedPlan as PlanId);
  };

  const createDefaultProject = (email: string) => {
      const defaultProject: Project = { id: 'proj_' + Date.now(), name: 'My First Project', createdAt: Date.now() };
      setProjects([defaultProject]);
      setCurrentProjectId(defaultProject.id);
      localStorage.setItem(`gemini_projects_${email}`, JSON.stringify([defaultProject]));
  };

  const handleCreateProject = (name: string) => {
      const newProject: Project = { id: 'proj_' + Date.now(), name: name, createdAt: Date.now() };
      const updated = [...projects, newProject];
      setProjects(updated);
      setCurrentProjectId(newProject.id);
      localStorage.setItem(`gemini_projects_${userEmail}`, JSON.stringify(updated));
  };

  const handleSelectPlan = (plan: PlanId) => {
      setCurrentPlan(plan);
      localStorage.setItem(`gemini_plan_${userEmail}`, plan);
  };

  // 1. First: Country & Language Selection (Mandatory)
  if (!initialLocale) return <LocaleSelector onComplete={onLocaleComplete} />;
  
  // 2. Second: Security Gate (Identity Verification)
  if (!isVerified) return <SecurityGate onVerified={handleVerification} />;

  // 3. Third: Main Workspace
  const renderContent = () => {
    switch (mode) {
      case AppMode.CHAT: return <ChatInterface userEmail={userEmail} projectId={currentProjectId} currentPlan={currentPlan} />;
      case AppMode.VIDEO: return <VideoStudio />;
      case AppMode.EDITOR: return <VideoEditor />;
      case AppMode.POSTS: return <PostCreator />;
      case AppMode.SETTINGS: return <SettingsView />;
      case AppMode.VOICE: return <VoiceStudio />;
      case AppMode.SERVICES: return <ServicesHub />;
      default: return <ChatInterface userEmail={userEmail} projectId={currentProjectId} currentPlan={currentPlan} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-gray-100 font-sans overflow-hidden">
      <Sidebar 
        currentMode={mode} setMode={setMode} projects={projects}
        currentProjectId={currentProjectId} onSelectProject={setCurrentProjectId}
        onCreateProject={handleCreateProject} userEmail={userEmail}
        currentPlan={currentPlan} onOpenSubscription={() => setIsSubscriptionModalOpen(true)}
      />
      
      {/* Main Container Layout */}
      <main className="flex-1 h-full overflow-hidden relative bg-slate-900 flex">
          
          {/* Central Content */}
          <div className="flex-1 h-full relative overflow-hidden flex flex-col pb-16">
              {renderContent()}
          </div>

          {/* Right Ad Sidebar (Visible on large screens for GO plan) */}
          {currentPlan === 'GO' && (
             <aside className="hidden 2xl:flex w-80 bg-slate-950 border-l border-slate-800 flex-col pb-24 overflow-y-auto custom-scrollbar z-20 shadow-2xl relative">
                  <div className="p-4 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Sponsored</span>
                      <span className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700">Ad</span>
                  </div>
                  <div className="p-2 space-y-4">
                      {/* Stacked Ads */}
                      <GoogleAd onRemoveAds={() => setIsSubscriptionModalOpen(true)} />
                      <GoogleAd onRemoveAds={() => setIsSubscriptionModalOpen(true)} />
                      <GoogleAd onRemoveAds={() => setIsSubscriptionModalOpen(true)} />
                      
                      <div className="p-4 text-center mt-4 border-t border-slate-800">
                          <p className="text-xs text-gray-500 mb-2">Want to remove these ads?</p>
                          <button 
                              onClick={() => setIsSubscriptionModalOpen(true)}
                              className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline"
                          >
                              Upgrade to Pro
                          </button>
                      </div>
                  </div>
             </aside>
          )}

      </main>

      {currentPlan === 'GO' && <StickyAdBanner onRemoveAds={() => setIsSubscriptionModalOpen(true)} />}
      <SubscriptionModal isOpen={isSubscriptionModalOpen} onClose={() => setIsSubscriptionModalOpen(false)} currentPlan={currentPlan} onSelectPlan={handleSelectPlan} />
    </div>
  );
};

const App: React.FC = () => {
  // Default locale to skip the selector screen as requested.
  const [localeData, setLocaleData] = useState<{ country: string, language: string, languageCode: string } | null>({
    country: 'Spain',
    language: 'Español',
    languageCode: 'es'
  });

  const handleLocaleComplete = (country: string, language: string, languageCode: string) => {
    const data = { country, language, languageCode };
    // We still save it to pre-fill the form next time, but we don't auto-hydrate the state to skip the screen.
    localStorage.setItem('gemini_workspace_locale', JSON.stringify(data));
    setLocaleData(data);
  };

  return (
    <LanguageProvider initialLanguage={localeData?.languageCode}>
        <MainApp initialLocale={localeData} onLocaleComplete={handleLocaleComplete} />
    </LanguageProvider>
  );
};

export default App;