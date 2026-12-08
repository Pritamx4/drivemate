import { useEffect, useState, useCallback } from 'react';
import { ThemeContext } from './useTheme';

const STORAGE_KEY = 'color-scheme';

function getSystemScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaScheme(scheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', scheme === 'light' || scheme === 'dark' ? scheme : 'light dark');
  }
}

export function ThemeProvider({ children }) {
  const [override, setOverride] = useState(getStoredScheme);
  const [systemScheme, setSystemScheme] = useState(getSystemScheme);

  const resolvedTheme = override ?? systemScheme;

  useEffect(() => {
    applyMetaScheme(override);
  }, [override]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (e) => {
      setSystemScheme(e.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handleMediaChange);

    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        const next = getStoredScheme();
        setOverride(next);
        applyMetaScheme(next);
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      media.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const currentRendered = override ?? getSystemScheme();
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    const currentSystem = getSystemScheme();

    if (target !== currentSystem) {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore storage errors when blocked
      }
      setOverride(target);
      applyMetaScheme(target);
    } else {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors when blocked
      }
      setOverride(null);
      applyMetaScheme(null);
    }
  }, [override]);

  return (
    <ThemeContext.Provider value={{ resolvedTheme, isOverride: override !== null, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
