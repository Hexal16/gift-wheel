import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { en, type Text } from './en';
import { lv } from './lv';

export type Language = 'en' | 'lv';

const LANGUAGE_KEY = 'gift-wheel/language';
const TEXTS: Record<Language, Text> = { en, lv };

interface LanguageState {
  language: Language;
  text: Text;
  setLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageState | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      return;
    }
  }, [language]);

  const state = useMemo(() => ({ language, text: TEXTS[language], setLanguage }), [language]);
  return <LanguageContext value={state}>{children}</LanguageContext>;
}

export function useLanguage() {
  const state = useContext(LanguageContext);
  if (!state) throw new Error('useLanguage needs a LanguageProvider');
  return state;
}

export const useText = () => useLanguage().text;

function initialLanguage(): Language {
  const fromBrowser = navigator.language.startsWith('lv') ? 'lv' : 'en';
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return saved === 'en' || saved === 'lv' ? saved : fromBrowser;
  } catch {
    return fromBrowser;
  }
}
