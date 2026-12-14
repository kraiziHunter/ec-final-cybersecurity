import { createContext, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'ec-cyber-theme';
const ThemeContext = createContext(null);

export function isLightTheme(themeId) {
  return themeId === 'paper' || themeId === 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'obsidian' || saved === 'dark') return 'obsidian';
      return 'paper';
    } catch {
      return 'paper';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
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
