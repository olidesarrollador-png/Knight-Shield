
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface AdContent {
  id: string;
  brand: string;
  title: string;
  description: string;
  image: string;
  link: string;
  badge?: string;
  theme?: string;
}

const ADS: AdContent[] = [
  {
    id: 'google_cloud',
    brand: 'Cloud Computing',
    title: 'Build what\'s next',
    description: 'Get free credits to deploy dynamic websites and AI models.',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    link: 'https://cloud.google.com',
    badge: 'Free Credits',
    theme: 'from-blue-900 to-indigo-900'
  },
  {
    id: 'pixel_9',
    brand: 'Next-Gen Mobile',
    title: 'Built with AI',
    description: 'Hardware optimized for advanced neural processing.',
    image: 'https://images.unsplash.com/photo-1610602324900-58097b69c4a0?auto=format&fit=crop&w=600&q=80',
    link: 'https://store.google.com',
    badge: 'Trending',
    theme: 'from-zinc-900 to-stone-900'
  }
];

interface GoogleAdProps {
    onRemoveAds: () => void;
}

const GoogleAd: React.FC<GoogleAdProps> = ({ onRemoveAds }) => {
  const { t } = useLanguage();
  const [currentAdIndex, setCurrentAdIndex] = useState(() => Math.floor(Math.random() * ADS.length));
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ADS.length);
    }, 15000); 
    return () => clearInterval(interval);
  }, []);

  const ad = ADS[currentAdIndex];
  if (!isVisible) return null;

  return (
    <div className="mx-3 mb-4 mt-2 group relative rounded-2xl overflow-hidden shadow-xl border border-white/5 animate-fade-in transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]">
        <div className={`absolute inset-0 bg-gradient-to-br ${ad.theme || 'from-slate-900 to-slate-800'} transition-colors duration-1000`}></div>
        <div className="absolute inset-0 opacity-40 mix-blend-overlay">
            <img src={ad.image} alt="bg" className="w-full h-full object-cover" />
        </div>

        <div className="relative z-10 p-5 flex flex-col h-full min-h-[220px]">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-2">
                     <span className="text-[10px] font-bold text-white/80 uppercase tracking-widest">{t('ad_label')}</span>
                     <span className="w-1 h-1 rounded-full bg-white/50"></span>
                     <span className="text-[10px] font-bold text-white uppercase tracking-widest">{ad.brand}</span>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-end mb-2">
                 <h4 className="text-xl font-google-sans font-bold text-white leading-tight mb-2 drop-shadow-md">
                     {ad.title}
                 </h4>
                 <p className="text-xs text-gray-200 font-medium leading-relaxed drop-shadow">
                     {ad.description}
                 </p>
            </div>

            <a 
                href={ad.link}
                target="_blank" 
                rel="noopener noreferrer"
                className="block w-full text-center py-2.5 bg-white text-slate-900 text-xs font-bold rounded-lg shadow-lg hover:bg-gray-100 transition-all transform active:scale-95"
            >
                Learn More <i className="fas fa-arrow-right ml-1 text-[10px]"></i>
            </a>

            <button 
                onClick={onRemoveAds}
                className="mt-3 text-[10px] text-white/40 hover:text-white flex items-center justify-center w-full transition-colors"
            >
                <i className="fas fa-times-circle mr-1"></i> {t('ad_remove')}
            </button>
        </div>
    </div>
  );
};

export default GoogleAd;
