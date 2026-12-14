import { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext(null);
const FIXED_THEME = 'paper';

export function isLightTheme() {
  return true;
}

export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', FIXED_THEME);
    try {
      localStorage.removeItem('ec-cyber-theme');
    } catch {
      // Ignore
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme: FIXED_THEME,
        setTheme: () => {},
        toggleTheme: () => {},
      }}
    >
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
