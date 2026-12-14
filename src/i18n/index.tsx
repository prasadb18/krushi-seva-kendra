import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en } from './en';
import { hi } from './hi';
import { mr } from './mr';

// ponytail: tiny dictionary lookup instead of i18next; switch if we need plurals or ICU formats.
const dicts = { mr, hi, en };
export type Lang = keyof typeof dicts;
export type TKey = keyof typeof mr;

// Language names are always shown in their own script.
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'mr', label: 'मराठी' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'en', label: 'English' },
];

const STORAGE_KEY = 'lang';
const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'mr',
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('mr');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v && v in dicts) setLangState(v as Lang);
    });
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(STORAGE_KEY, l);
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export function useT() {
  const { lang } = useLang();
  return (key: TKey, vars?: Record<string, string | number>) =>
    dicts[lang][key].replace(/\{(\w+)\}/g, (m, name) => String(vars?.[name] ?? m));
}
