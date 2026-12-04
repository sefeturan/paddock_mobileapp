import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { useT } from '@/i18n';
import { makeStyles, useTheme } from '@/theme';
import { errorMessage } from '@/utils/errorMessage';
import { AppText } from './AppText';

export function LoadingState({ label, compact = false }: { label?: string; compact?: boolean }) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useT();
  return (
    <View style={[styles.box, compact ? styles.compact : null]} accessibilityRole="progressbar">
      <ActivityIndicator color={theme.colors.accent} />
      <AppText variant="caption" tone="secondary">
        {label ?? t('common.loading')}
      </AppText>
    </View>
  );
}

export function ErrorState({
  error,
  onRetry,
  compact = false,
}: {
  error: unknown;
  onRetry?: () => void;
  compact?: boolean;
}) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useT();
  return (
    <View style={[styles.box, compact ? styles.compact : null]} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={compact ? 22 : 30} color={theme.colors.textMuted} />
      <AppText variant="bodyStrong" align="center">
        {t('errors.title')}
      </AppText>
      <AppText variant="caption" tone="secondary" align="center">
        {errorMessage(error, t)}
      </AppText>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.retry} accessibilityRole="button">
          <AppText variant="captionStrong" tone="onAccent">
            {t('common.retry')}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  message,
  icon = 'flag-outline',
  compact = false,
}: {
  title: string;
  message?: string;
  icon?: 'flag-outline' | 'search-outline' | 'calendar-outline' | 'trophy-outline' | 'time-outline';
  compact?: boolean;
}) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={[styles.box, compact ? styles.compact : null]}>
      <Ionicons name={icon} size={compact ? 22 : 30} color={theme.colors.textMuted} />
      <AppText variant="bodyStrong" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="caption" tone="secondary" align="center">
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

/** The subset of a TanStack Query result that QueryBoundary needs. */
export interface QueryLike<T> {
  data: T | undefined;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => unknown;
}

export interface QueryBoundaryProps<T> {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
  isEmpty?: (data: T) => boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyIcon?: 'flag-outline' | 'search-outline' | 'calendar-outline' | 'trophy-outline' | 'time-outline';
  compact?: boolean;
}

/**
 * Renders loading, error (with retry) and empty states for a query, and calls
 * `children` with the data otherwise. Every data section in the app uses it,
 * so no screen can forget one of the states.
 */
export function QueryBoundary<T>({
  query,
  children,
  isEmpty,
  emptyTitle,
  emptyMessage,
  emptyIcon,
  compact = false,
}: QueryBoundaryProps<T>) {
  if (query.isPending) return <LoadingState compact={compact} />;
  if (query.isError || query.data === undefined) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} compact={compact} />;
  }
  if (isEmpty?.(query.data)) {
    return <EmptyState title={emptyTitle ?? ''} message={emptyMessage} icon={emptyIcon} compact={compact} />;
  }
  return <>{children(query.data)}</>;
}

const useStyles = makeStyles((t) => ({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.sm,
    paddingVertical: t.spacing.xxxl,
    paddingHorizontal: t.spacing.xl,
  },
  compact: {
    paddingVertical: t.spacing.xl,
  },
  retry: {
    marginTop: t.spacing.sm,
    backgroundColor: t.colors.accent,
    paddingHorizontal: t.spacing.xl,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.pill,
  },
}));
