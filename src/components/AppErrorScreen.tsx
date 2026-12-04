import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { deviceLanguage, translate } from '@/i18n';
import { darkColors, radius, spacing, typography } from '@/theme/tokens';

export interface AppErrorScreenProps {
  error: Error;
  onRetry: () => void;
}

/**
 * Shown when a screen crashes while rendering. It is rendered by the route's ErrorBoundary, outside
 * Paddock's providers, so it uses the static dark palette and the device language instead of hooks
 * that depend on the ThemeProvider or the settings store.
 */
export function AppErrorScreen({ error, onRetry }: AppErrorScreenProps) {
  const insets = useSafeAreaInsets();
  const language = deviceLanguage();
  const colors = darkColors;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: insets.top + spacing.xxxl,
        paddingHorizontal: spacing.xl,
        gap: spacing.md,
      }}
      accessibilityRole="alert"
    >
      <Text style={{ ...typography.title, color: colors.textPrimary }}>{translate(language, 'errors.crashTitle')}</Text>
      <Text style={{ ...typography.body, color: colors.textSecondary }}>
        {translate(language, 'errors.crashMessage')}
      </Text>

      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }) => ({
          alignSelf: 'flex-start',
          marginTop: spacing.sm,
          backgroundColor: colors.accent,
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          borderRadius: radius.pill,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Text style={{ ...typography.bodyStrong, color: colors.textOnAccent }}>
          {translate(language, 'common.retry')}
        </Text>
      </Pressable>

      {__DEV__ ? (
        <ScrollView style={{ marginTop: spacing.lg }}>
          <Text selectable style={{ ...typography.caption, color: colors.textMuted }}>
            {error.message}
          </Text>
        </ScrollView>
      ) : null}
    </View>
  );
}
