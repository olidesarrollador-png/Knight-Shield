import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, LanguageCode } from '../utils/translations';
import { ThemeColor } from '../types';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode, initialLanguage?: string }> = ({ children, initialLanguage }) => {
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [themeColor, setThemeColorState] = useState<ThemeColor>('blue');

  useEffect(() => {
    // Load Language
    if (initialLanguage) {
        setLanguageState(initialLanguage as LanguageCode);
    } else {
        const saved = localStorage.getItem('gemini_workspace_locale');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.languageCode) {
                 setLanguageState(parsed.languageCode);
            }
        }
    }

    // Load Theme
    const savedTheme = localStorage.getItem('gemini_theme_color');
    if (savedTheme) {
        setThemeColorState(savedTheme as ThemeColor);
    }
  }, [initialLanguage]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    const saved = localStorage.getItem('gemini_workspace_locale');
    let data = saved ? JSON.parse(saved) : {};
    data.languageCode = lang;
    localStorage.setItem('gemini_workspace_locale', JSON.stringify(data));
  };

  const setThemeColor = (color: ThemeColor) => {
      setThemeColorState(color);
      localStorage.setItem('gemini_theme_color', color);
  }

  const t = (key: string): string => {
    const dict = translations[language] || translations['en'];
    return dict[key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, themeColor, setThemeColor }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};