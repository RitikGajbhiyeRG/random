import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../data/translations';

const LanguageContext = createContext(null);

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'EN' },
  { code: 'mr', label: 'मराठी', native: 'मराठी' },
  { code: 'hi', label: 'हिंदी', native: 'हिंदी' },
];

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem('akk_lang');
      return saved && translations[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('akk_lang', language);
      document.documentElement.lang = language;
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] ?? translations.en[key] ?? key;
  };

  const getLocalized = (value) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || value.en || Object.values(value)[0] || '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, getLocalized, LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
