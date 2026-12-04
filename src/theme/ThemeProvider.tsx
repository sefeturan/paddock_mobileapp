import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

import { useSettingsStore } from '@/stores/settingsStore';
import { buildTheme, type Theme } from './tokens';

const ThemeContext = createContext<Theme>(buildTheme('dark'));

/**
 * Resolves the user's theme preference (system / dark / light) into a concrete
 * theme object and provides it to the whole app.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const preference = useSettingsStore((state) => state.theme);
  const systemScheme = useColorScheme();

  const scheme: 'dark' | 'light' =
    preference === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : preference;

  const theme = useMemo(() => buildTheme(scheme), [scheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

/**
 * Creates a hook that returns memoised, theme-aware styles.
 *
 * const useStyles = makeStyles((t) => ({ card: { backgroundColor: t.colors.surface } }));
 * const styles = useStyles();
 */
export function makeStyles<T extends StyleSheet.NamedStyles<T>>(factory: (theme: Theme) => T) {
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
  };
}
