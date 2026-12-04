import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, type AppStateStatus } from 'react-native';

import { CURRENT_SEASON_STALE_MS } from '@/constants/config';

/**
 * One QueryClient for the whole app.
 * - retry: false, because the Jolpica client already retries with backoff.
 * - gcTime 24 h, so data you have seen stays in memory while the app runs.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: CURRENT_SEASON_STALE_MS,
      gcTime: 24 * 60 * 60 * 1000,
    },
  },
});

/** React Native has no window focus event: refetch stale queries when the app returns to the foreground. */
focusManager.setEventListener((handleFocus) => {
  const subscription = AppState.addEventListener('change', (status: AppStateStatus) => {
    handleFocus(status === 'active');
  });
  return () => subscription.remove();
});
