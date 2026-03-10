import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ThemeColor } from '../types';
import { ALL_LANGUAGES } from '../utils/languages';

const SettingsView: React.FC = () => {
  const { t, themeColor, setThemeColor, language, setLanguage } = useLanguage();

  const handleReset = () => {
    if (confirm('Are you sure? This will delete all your local project data.')) {
        localStorage.clear();
        window.location.reload();
    }
  };

  const colors: ThemeColor[] = ['blue', 'purple', 'green', 'orange', 'pink', 'red'];

  return (
    <div className="h-full bg-slate-900 text-gray-100 p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-google-sans mb-8 border-b border-gray-700 pb-4">{t('settings_header') || 'Protocols'}</h1>
            
            <div className="space-y-8">
                {/* Language Selection */}
                <section>
                    <h2 className="text-xl font-bold text-green-400 mb-4">Neural Interface Language</h2>
                    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
                        <p className="text-sm text-gray-400 mb-4">Select the primary language for the Knight Shield interface. Support for 110+ global dialects.</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative">
                                <select 
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-green-500 transition-all appearance-none"
                                >
                                    {ALL_LANGUAGES.map(lang => (
                                        <option key={lang.code} value={lang.code}>
                                            {lang.nativeName} ({lang.name})
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute right-3 top-4 pointer-events-none text-gray-500">
                                    <i className="fas fa-chevron-down"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Appearance */}
                <section>
                    <h2 className="text-xl font-bold text-blue-400 mb-4">{t('settings_appearance')}</h2>
                    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                            <div>
                                <h3 className="font-medium text-white">{t('settings_theme_dark')}</h3>
                                <p className="text-sm text-gray-400">{t('settings_theme_desc')}</p>
                            </div>
                            <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
                                <input type="checkbox" checked disabled className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-not-allowed translate-x-6"/>
                                <label className="toggle-label block overflow-hidden h-6 rounded-full bg-blue-600 cursor-not-allowed"></label>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-medium text-white mb-3">Accent Color</h3>
                            <div className="flex space-x-4">
                                {colors.map(c => (
                                    <button
                                        key={c}
                                        onClick={() => setThemeColor(c)}
                                        className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-110 ${
                                            themeColor === c ? 'border-white' : 'border-transparent'
                                        }`}
                                        style={{ backgroundColor: `var(--color-${c})` }} // Simplified, relies on tailwind classes mostly
                                    >
                                        <div className={`w-8 h-8 rounded-full bg-${c}-600`}></div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Account / Data */}
                <section>
                    <h2 className="text-xl font-bold text-purple-400 mb-4">{t('settings_general')}</h2>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden divide-y divide-slate-700">
                        <div className="p-6">
                            <h3 className="font-medium text-white mb-1">{t('settings_api')}</h3>
                            <p className="text-sm text-gray-400 mb-3">{t('settings_api_desc')}</p>
                            <button onClick={() => window.aistudio?.openSelectKey()} className="text-sm bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded transition">
                                Manage Keys
                            </button>
                        </div>
                        <div className="p-6">
                            <h3 className="font-medium text-red-400 mb-1">{t('settings_reset')}</h3>
                            <p className="text-sm text-gray-400 mb-3">{t('settings_reset_desc')}</p>
                            <button onClick={handleReset} className="text-sm border border-red-500/50 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded transition">
                                <i className="fas fa-trash-alt mr-2"></i> {t('settings_reset')}
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    </div>
  );
};

export default SettingsView;