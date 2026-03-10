
import React, { useState, useEffect } from 'react';
import { LanguageCode } from '../utils/translations';

interface LocaleSelectorProps {
  onComplete: (country: string, language: string, languageCode: string) => void;
}

const COUNTRIES = [
  "United States", "Spain", "Mexico", "United Kingdom", "Germany", "France", "Japan", "Brazil", "Canada", "Australia"
];

const LANGUAGES: { code: LanguageCode, name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'jp', name: '日本語' }
];

const LocaleSelector: React.FC<LocaleSelectorProps> = ({ onComplete }) => {
  const [country, setCountry] = useState('');
  const [languageCode, setLanguageCode] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('knight_shield_locale');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.country) setCountry(parsed.country);
        if (parsed.languageCode) setLanguageCode(parsed.languageCode);
      } catch (e) { console.error(e); }
    }
  }, []);

  const handleSubmit = () => {
    if (country && languageCode) {
      const langName = LANGUAGES.find(l => l.code === languageCode)?.name || 'English';
      onComplete(country, langName, languageCode);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-lg space-y-12 animate-fade-in">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center border border-slate-800 shadow-[0_0_50px_rgba(37,99,235,0.15)]">
              <i className="fas fa-shield-halved text-5xl text-blue-500"></i>
            </div>
          </div>
          <h1 className="text-5xl font-extrabold text-white tracking-tighter">KNIGHT SHIELD</h1>
          <p className="text-slate-400 font-medium text-xl">Region & Compliance Settings</p>
        </div>

        <div className="space-y-8 bg-slate-900/50 p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Select Operational Region</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-slate-950 border-2 border-slate-800 focus:border-blue-500 rounded-2xl px-6 py-4 text-lg font-bold text-white transition-all appearance-none outline-none"
            >
              <option value="" disabled>Select Country</option>
              {COUNTRIES.sort().map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Primary Language</label>
            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="w-full bg-slate-950 border-2 border-slate-800 focus:border-blue-500 rounded-2xl px-6 py-4 text-lg font-bold text-white transition-all appearance-none outline-none"
            >
              <option value="" disabled>Select Language</option>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!country || !languageCode}
            className={`w-full py-5 px-8 rounded-full text-lg font-extrabold text-white transition-all transform active:scale-95
              ${(!country || !languageCode) 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.4)]'
              }`}
          >
            CONFIRM CONFIGURATION
          </button>
        </div>
        
        <div className="text-center pt-8 opacity-30">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">
            Knight Shield Security Framework
          </p>
        </div>
      </div>
    </div>
  );
};

export default LocaleSelector;
