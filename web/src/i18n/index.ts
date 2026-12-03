import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar.json';
import en from './en.json';

export type AppLanguage = 'ar' | 'en';

const stored = (localStorage.getItem('frmcc.lang') as AppLanguage) || 'ar';

export function applyDocumentDirection(lang: AppLanguage) {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

void i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: stored,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

applyDocumentDirection(stored);

i18n.on('languageChanged', (lang) => {
  localStorage.setItem('frmcc.lang', lang);
  applyDocumentDirection(lang as AppLanguage);
});

export default i18n;
