import { useCallback, useState } from 'react';

/**
 * Pull-to-refresh state for a screen that shows several queries.
 * Pass the queries' refetch functions; `refreshing` stays true until all finish.
 */
export function useRefresh(...refetchers: (() => Promise<unknown>)[]) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.allSettled(refetchers.map((refetch) => refetch()));
    } finally {
      setRefreshing(false);
    }
    // refetch functions from TanStack Query are stable between renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refetchers);

  return { refreshing, onRefresh };
}
