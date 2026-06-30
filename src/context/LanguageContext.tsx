import React, { createContext, useContext, useState } from 'react';
import { translations } from '../utils/translations';
import type { Language } from '../utils/translations';

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['ru']) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Try to load language from localStorage, otherwise default to Russian 'ru'
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('oson_rent_lang');
    if (saved === 'ru' || saved === 'uz' || saved === 'eng') {
      return saved;
    }
    return 'ru';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('oson_rent_lang', lang);
  };

  const t = (key: keyof typeof translations['ru']): string => {
    return translations[language][key] || translations['ru'][key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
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
