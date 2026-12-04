import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

export type ThemePreference = 'system' | 'dark' | 'light';
export type LanguagePreference = 'system' | 'en' | 'tr';
export type TimeZonePreference = 'device' | 'UTC';

interface SettingsState {
  theme: ThemePreference;
  language: LanguagePreference;
  timeZone: TimeZonePreference;
  setTheme: (theme: ThemePreference) => void;
  setLanguage: (language: LanguagePreference) => void;
  setTimeZone: (timeZone: TimeZonePreference) => void;
  reset: () => void;
}

const DEFAULTS = {
  theme: 'dark' as ThemePreference,
  language: 'system' as LanguagePreference,
  timeZone: 'device' as TimeZonePreference,
};

/**
 * expo-sqlite's key-value store is itself backed by SQLite, so settings live in
 * the same storage engine as the rest of the app. The synchronous API lets
 * Zustand hydrate before the first render, which avoids a theme "flash".
 */
const sqliteStorage: StateStorage = {
  getItem: (name) => Storage.getItemSync(name),
  setItem: (name, value) => Storage.setItemSync(name, value),
  removeItem: (name) => {
    Storage.removeItemSync(name);
  },
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setTimeZone: (timeZone) => set({ timeZone }),
      reset: () => set({ ...DEFAULTS }),
    }),
    {
      name: 'paddock.settings',
      version: 1,
      storage: createJSONStorage(() => sqliteStorage),
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        timeZone: state.timeZone,
      }),
    },
  ),
);
