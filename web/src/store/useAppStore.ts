import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppLanguage } from '../i18n';
import i18n from '../i18n';

export type Theme = 'dark' | 'light' | 'contrast';

interface AppState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  lang: AppLanguage;
  setLang: (l: AppLanguage) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('frmcc.theme', theme);
}

const initialTheme = (localStorage.getItem('frmcc.theme') as Theme) || 'dark';
applyTheme(initialTheme);

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: initialTheme,
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      lang: (localStorage.getItem('frmcc.lang') as AppLanguage) || 'ar',
      setLang: (lang) => {
        void i18n.changeLanguage(lang);
        set({ lang });
      },
      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: 'frmcc-ui' },
  ),
);
