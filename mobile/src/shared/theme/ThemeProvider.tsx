/**
 * Theme context — light / dark, driven by app store.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from 'react';
import { globalAppStore } from '../../store/appStore.ts';
import { getThemeColors, type AppThemeColors, type AppThemeMode } from './appTheme.ts';

const ThemeContext = createContext<AppThemeColors>(getThemeColors('dark'));

export const ThemeProvider: FC<{ readonly children: ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppThemeMode>(
    () => globalAppStore.getState().themeMode,
  );

  useEffect(() => {
    return globalAppStore.subscribe((state) => {
      setMode(state.themeMode);
    });
  }, []);

  const colors = useMemo(() => getThemeColors(mode), [mode]);
  return <ThemeContext.Provider value={colors}>{children}</ThemeContext.Provider>;
};

export function useAppTheme(): AppThemeColors {
  return useContext(ThemeContext);
}

export function useThemeMode(): AppThemeMode {
  return useAppTheme().mode;
}
