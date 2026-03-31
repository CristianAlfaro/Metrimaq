// src/context/ThemeContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const stored = localStorage.getItem('theme');
    return ['light', 'dark', 'auto'].includes(stored) ? stored : 'auto';
  });
  const [siteName, setSiteNameState] = useState(() => localStorage.getItem('siteName') || 'METRIMAQ');
  const [siteLogo, setSiteLogoState] = useState(() => localStorage.getItem('siteLogo') || null);

  useEffect(() => {
    const apply = (isDark) => {
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    };

    if (theme === 'auto') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const handler = (e) => apply(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    } else {
      apply(theme === 'dark');
    }
  }, [theme]);

  const setTheme = (val) => {
    localStorage.setItem('theme', val);
    setThemeState(val);
  };

  const setSiteName = (val) => {
    localStorage.setItem('siteName', val);
    setSiteNameState(val);
  };

  const setSiteLogo = (val) => {
    if (val) {
      localStorage.setItem('siteLogo', val);
    } else {
      localStorage.removeItem('siteLogo');
    }
    setSiteLogoState(val);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, siteName, setSiteName, siteLogo, setSiteLogo }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
