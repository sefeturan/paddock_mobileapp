import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface ScreenProps {
  /** Large title rendered inside the screen (tab screens have no native header). */
  title?: string;
  subtitle?: string;
  headerRight?: ReactNode;
  children: ReactNode;
  /** Adds the status-bar inset; true for tab screens, false under a native header. */
  withTopInset?: boolean;
  /** false renders a plain View, for screens that manage their own list (FlatList). */
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function Screen({
  title,
  subtitle,
  headerRight,
  children,
  withTopInset = false,
  scroll = true,
  refreshing = false,
  onRefresh,
}: ScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const topPadding = withTopInset ? insets.top : 0;

  const header = title ? <ScreenHeader title={title} subtitle={subtitle} right={headerRight} /> : null;

  if (!scroll) {
    return (
      <View style={[styles.root, { paddingTop: topPadding }]}>
        {header ? <View style={styles.headerOnly}>{header}</View> : null}
        {children}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, { paddingTop: topPadding + theme.spacing.sm }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.accent} />
          ) : undefined
        }
      >
        {header}
        {children}
      </ScrollView>
      {/* Solid backdrop behind the status bar, so scrolled content doesn't show through it. */}
      {withTopInset ? <View style={[styles.statusBarBackdrop, { height: insets.top }]} /> : null}
    </View>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <AppText variant="display" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="secondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flex: 1,
    backgroundColor: t.colors.background,
  },
  content: {
    paddingHorizontal: t.spacing.lg,
    paddingBottom: t.spacing.xxxl,
    gap: t.spacing.lg,
  },
  statusBarBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: t.colors.background,
  },
  headerOnly: {
    paddingHorizontal: t.spacing.lg,
    paddingTop: t.spacing.sm,
    paddingBottom: t.spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
  },
  headerText: {
    flex: 1,
    gap: t.spacing.xxs,
  },
}));
