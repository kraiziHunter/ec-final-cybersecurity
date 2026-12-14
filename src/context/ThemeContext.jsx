import { createContext, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'ec-cyber-theme';
const ThemeContext = createContext(null);

export const THEME_OPTIONS = [
  {
    id: 'light',
    label: 'Светлый монохром',
    desc: 'Чистый белый и строгий чёрный',
    isDark: false,
    previewBg: '#FFFFFF',
    previewAccent: '#09090B',
  },
  {
    id: 'dark',
    label: 'Тёмный монохром',
    desc: 'Глубокий чёрный и белый акцент',
    isDark: true,
    previewBg: '#09090B',
    previewAccent: '#FAFAFA',
  },
  {
    id: 'emerald',
    label: 'Изумрудный SOC',
    desc: 'Тёмный графит и зелёный неон',
    isDark: true,
    previewBg: '#0A0E0D',
    previewAccent: '#10B981',
  },
  {
    id: 'cobalt',
    label: 'Кобальт Cyber',
    desc: 'Ночной сланец и синий акцент',
    isDark: true,
    previewBg: '#090D16',
    previewAccent: '#3B82F6',
  },
  {
    id: 'amber',
    label: 'Янтарный терминал',
    desc: 'Ретро-монитор в тёплых тонах',
    isDark: true,
    previewBg: '#0C0A08',
    previewAccent: '#F59E0B',
  },
  {
    id: 'sand',
    label: 'Тёплый алебастр',
    desc: 'Мягкий бумажный фон для чтения',
    isDark: false,
    previewBg: '#FAF8F5',
    previewAccent: '#1E293B',
  },
];

const VALID_THEME_IDS = new Set(THEME_OPTIONS.map((t) => t.id));

export function isLightTheme(themeId) {
  return themeId === 'light' || themeId === 'sand';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return VALID_THEME_IDS.has(saved) ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Игнорируем ограничения localStorage
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (isLightTheme(prev) ? 'dark' : 'light'));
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
