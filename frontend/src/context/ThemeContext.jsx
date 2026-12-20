import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'th_portal_theme';

const ThemeContext = createContext({
  theme: 'dark',
  isDark: true,
  setTheme: () => {},
  toggleTheme: () => {},
  palette: {
    accent: '#9D6BFF',
    warning: '#F15B3A',
    grid: '#362963',
    track: '#362963',
    axis: '#A79DC2',
  },
});

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isDark = theme === 'dark';

  const palette = isDark
    ? {
        accent: '#9D6BFF',
        warning: '#F15B3A',
        grid: '#362963',
        track: '#362963',
        axis: '#A79DC2',
      }
    : {
        accent: '#542A91',
        warning: '#F15B3A',
        grid: '#E5E0EE',
        track: '#E5E0EE',
        axis: '#5A5570',
      };

  return (
    <ThemeContext.Provider value={{ theme, isDark, setTheme, toggleTheme, palette }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
