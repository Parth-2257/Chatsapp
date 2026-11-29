import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

import { AppTheme, darkTheme, lightTheme, ThemeMode } from '../constants/theme';
import { getItem, setItem, STORAGE_KEYS } from '../services/storageService';

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  theme: AppTheme;
  isLoaded: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(systemScheme === 'dark' ? 'dark' : 'light');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getItem<ThemeMode>(STORAGE_KEYS.THEME_MODE).then((saved) => {
      if (active && (saved === 'light' || saved === 'dark')) {
        setMode(saved);
      }
      if (active) setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = async (next: ThemeMode) => {
    setMode(next);
    await setItem(STORAGE_KEYS.THEME_MODE, next);
  };

  const toggleTheme = async () => {
    await setThemeMode(mode === 'dark' ? 'light' : 'dark');
  };

  const value: ThemeContextValue = {
    mode,
    isDark: mode === 'dark',
    theme: mode === 'dark' ? darkTheme : lightTheme,
    isLoaded,
    setThemeMode,
    toggleTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
