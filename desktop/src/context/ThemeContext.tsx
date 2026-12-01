import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark' | 'dim' | 'emerald' | 'sunset' | 'hacker';

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  subtitle: string;
  bg: string;
  cardBg: string;
  border: string;
  previewText: string;
  badge: string;
  accentColor: string;
  type: 'light' | 'dark';
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'light',
    name: 'Day',
    subtitle: 'Crisp & Clean Light',
    bg: '#ffffff',
    cardBg: '#f7f9f9',
    border: '#e5e7eb',
    previewText: '#111827',
    badge: 'Daylight',
    accentColor: '#1d9bf0',
    type: 'light',
  },
  {
    id: 'dark',
    name: 'Lights Out',
    subtitle: 'Pure OLED Black',
    bg: '#000000',
    cardBg: '#121519',
    border: '#27272a',
    previewText: '#ffffff',
    badge: 'Night',
    accentColor: '#1d9bf0',
    type: 'dark',
  },
  {
    id: 'dim',
    name: 'Dim Navy',
    subtitle: 'Midnight Twilight Blue',
    bg: '#15202b',
    cardBg: '#1e2732',
    border: '#38444d',
    previewText: '#f7f9f9',
    badge: 'Dim',
    accentColor: '#1d9bf0',
    type: 'dark',
  },
  {
    id: 'emerald',
    name: 'CodeHub Matrix',
    subtitle: 'Obsidian & Neon Emerald',
    bg: '#080f0c',
    cardBg: '#0f1d17',
    border: '#1b382b',
    previewText: '#ecfdf5',
    badge: 'CodeHub',
    accentColor: '#10b981',
    type: 'dark',
  },
  {
    id: 'sunset',
    name: 'Dusk Sunset',
    subtitle: 'Deep Amethyst & Amber',
    bg: '#141113',
    cardBg: '#1f1a1d',
    border: '#3a2e36',
    previewText: '#fdf4ff',
    badge: 'Sunset',
    accentColor: '#f97316',
    type: 'dark',
  },
  {
    id: 'hacker',
    name: 'Cyber Hacker',
    subtitle: 'Matrix CRT & Phosphor Green',
    bg: '#020603',
    cardBg: '#051007',
    border: '#0f3818',
    previewText: '#34d399',
    badge: 'Matrix',
    accentColor: '#00ff66',
    type: 'dark',
  },
];

interface ThemeContextValue {
  theme: ThemeMode;
  currentTheme: ThemeConfig;
  themes: ThemeConfig[];
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  isDark: boolean;
  isThemeModalOpen: boolean;
  openThemeModal: () => void;
  closeThemeModal: () => void;
  setIsThemeModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = (localStorage.getItem('clearfeed-theme') || localStorage.getItem('pulse518_theme')) as ThemeMode;
      if (saved && THEMES.some((t) => t.id === saved)) {
        return saved;
      }
    }
    return 'dark';
  });

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  const currentTheme = THEMES.find((t) => t.id === theme) || THEMES[1];
  const isDark = currentTheme.type === 'dark';

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem('clearfeed-theme', mode);
    localStorage.setItem('pulse518_theme', mode);
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(
      'light',
      'dark',
      'theme-light',
      'theme-dark',
      'theme-dim',
      'theme-emerald',
      'theme-sunset',
      'theme-hacker'
    );

    if (currentTheme.type === 'dark') {
      root.classList.add('dark');
      root.classList.add(`theme-${currentTheme.id}`);
    } else {
      root.classList.add('light');
      root.classList.add('theme-light');
    }

    localStorage.setItem('clearfeed-theme', currentTheme.id);
    localStorage.setItem('pulse518_theme', currentTheme.id);
  }, [theme, currentTheme]);

  const toggleTheme = () => {
    setThemeState((prev) => {
      const idx = THEMES.findIndex((t) => t.id === prev);
      const nextIdx = (idx + 1) % THEMES.length;
      return THEMES[nextIdx].id;
    });
  };

  const openThemeModal = () => setIsThemeModalOpen(true);
  const closeThemeModal = () => setIsThemeModalOpen(false);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        currentTheme,
        themes: THEMES,
        setTheme,
        toggleTheme,
        isDark,
        isThemeModalOpen,
        openThemeModal,
        closeThemeModal,
        setIsThemeModalOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
