import { createContext, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'ec-cyber-theme';
const ThemeContext = createContext(null);

export const THEME_OPTIONS = [
  {
    id: 'paper',
    label: 'Paper',
    subtitle: 'Светлая',
    desc: 'Чистый белый и глубокий графит',
    isDark: false,
    preview: {
      base: '#FFFFFF',
      surface: '#F4F4F5',
      elevated: '#FAFAFA',
      border: '#E4E4E7',
      text: '#111113',
      muted: '#A1A1AA',
      accent: '#18181B',
    },
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    subtitle: 'Тёмная',
    desc: 'Матовый чёрный без бликов',
    isDark: true,
    preview: {
      base: '#0B0C0E',
      surface: '#121316',
      elevated: '#181A1F',
      border: '#262930',
      text: '#F4F4F5',
      muted: '#52525B',
      accent: '#F4F4F5',
    },
  },
  {
    id: 'warm-stone',
    label: 'Warm Stone',
    subtitle: 'Тёплая бумага',
    desc: 'Кремовый фон для конспектов',
    isDark: false,
    preview: {
      base: '#F6F5F1',
      surface: '#ECEAE2',
      elevated: '#FCFBF8',
      border: '#DEDAD0',
      text: '#1F1E1B',
      muted: '#8C887E',
      accent: '#292724',
    },
  },
  {
    id: 'graphite-slate',
    label: 'Graphite & Slate',
    subtitle: 'Инженерный серый',
    desc: 'Тёмно-серый со стальным акцентом',
    isDark: true,
    preview: {
      base: '#141619',
      surface: '#1A1D21',
      elevated: '#21252B',
      border: '#2D323A',
      text: '#E2E8F0',
      muted: '#64748B',
      accent: '#94A3B8',
    },
  },
  {
    id: 'terminal-phosphor',
    label: 'Terminal Phosphor',
    subtitle: 'Оливково-серый',
    desc: 'Спокойный шалфей на матовом фоне',
    isDark: true,
    preview: {
      base: '#101311',
      surface: '#151916',
      elevated: '#1B211D',
      border: '#27302A',
      text: '#E6ECE8',
      muted: '#5E6E63',
      accent: '#4D7C5F',
    },
  },
  {
    id: 'high-contrast',
    label: 'High Contrast',
    subtitle: 'Максимальный контраст',
    desc: 'Абсолютный чёрный и чистый белый',
    isDark: true,
    preview: {
      base: '#000000',
      surface: '#0A0A0A',
      elevated: '#121212',
      border: '#FFFFFF',
      text: '#FFFFFF',
      muted: '#A3A3A3',
      accent: '#FFFFFF',
    },
  },
];

const LEGACY_THEME_MAP = {
  light: 'paper',
  dark: 'obsidian',
  sand: 'warm-stone',
  cobalt: 'graphite-slate',
  emerald: 'terminal-phosphor',
  amber: 'obsidian',
};

const VALID_THEME_IDS = new Set(THEME_OPTIONS.map((t) => t.id));

export function isLightTheme(themeId) {
  return themeId === 'paper' || themeId === 'warm-stone';
}

function resolveThemeId(raw) {
  if (!raw) return 'paper';
  if (VALID_THEME_IDS.has(raw)) return raw;
  return LEGACY_THEME_MAP[raw] || 'paper';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      return resolveThemeId(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return 'paper';
    }
  });

  const setTheme = (next) => {
    setThemeState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      return resolveThemeId(value);
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Игнорируем ограничения localStorage
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (isLightTheme(prev) ? 'obsidian' : 'paper'));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
