import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppText, Badge, Card, Screen, SectionHeader } from '@/components';
import type { IconName } from '@/components/IconButton';
import { useT, type TranslationKey } from '@/i18n';
import { makeStyles, useTheme } from '@/theme';

interface Tool {
  key: string;
  icon: IconName;
  title: TranslationKey;
  description: TranslationKey;
  /** Screen to open; tools still in development have none and show their phase instead. */
  href?: '/history' | '/settings';
  phase?: number;
}

const AVAILABLE: Tool[] = [
  {
    key: 'history',
    icon: 'time-outline',
    title: 'explore.history',
    description: 'explore.historyDesc',
    href: '/history',
  },
  {
    key: 'settings',
    icon: 'settings-outline',
    title: 'explore.settings',
    description: 'explore.settingsDesc',
    href: '/settings',
  },
];

/** Planned in the approved roadmap; listed so the app's scope is visible, but not tappable. */
const IN_DEVELOPMENT: Tool[] = [
  { key: 'circuits', icon: 'map-outline', title: 'explore.circuits', description: 'explore.circuitsDesc', phase: 4 },
  {
    key: 'constructors',
    icon: 'construct-outline',
    title: 'explore.constructors',
    description: 'explore.constructorsDesc',
    phase: 4,
  },
  { key: 'h2h', icon: 'git-compare-outline', title: 'explore.h2h', description: 'explore.h2hDesc', phase: 5 },
  { key: 'records', icon: 'ribbon-outline', title: 'explore.records', description: 'explore.recordsDesc', phase: 5 },
  {
    key: 'favorites',
    icon: 'star-outline',
    title: 'explore.favorites',
    description: 'explore.favoritesDesc',
    phase: 5,
  },
];

export function ExploreScreen() {
  const styles = useStyles();
  const { t } = useT();

  return (
    <Screen withTopInset title={t('explore.title')} subtitle={t('explore.subtitle')}>
      <SectionHeader title={t('explore.available')} />
      <View style={styles.grid}>
        {AVAILABLE.map((tool) => (
          <ToolTile key={tool.key} tool={tool} />
        ))}
      </View>

      <SectionHeader title={t('explore.upcoming')} />
      <View style={styles.grid}>
        {IN_DEVELOPMENT.map((tool) => (
          <ToolTile key={tool.key} tool={tool} />
        ))}
      </View>

      <Card>
        <AppText variant="micro" tone="muted">
          {t('explore.dataSources')}
        </AppText>
        <AppText variant="caption" tone="secondary" style={styles.paragraph}>
          {t('explore.attribution')}
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.paragraph}>
          {t('explore.disclaimer')}
        </AppText>
      </Card>
    </Screen>
  );
}

function ToolTile({ tool }: { tool: Tool }) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useT();
  const enabled = Boolean(tool.href);

  const body = (
    <>
      <View style={[styles.iconWrap, enabled ? styles.iconEnabled : null]}>
        <Ionicons name={tool.icon} size={22} color={enabled ? theme.colors.accent : theme.colors.textMuted} />
      </View>
      <AppText variant="bodyStrong" tone={enabled ? 'primary' : 'secondary'}>
        {t(tool.title)}
      </AppText>
      <AppText variant="caption" tone="muted" numberOfLines={2}>
        {t(tool.description)}
      </AppText>
      {tool.phase ? (
        <View style={styles.phase}>
          <Ionicons name="lock-closed" size={11} color={theme.colors.textMuted} />
          <Badge label={t('explore.phase', { phase: tool.phase })} />
        </View>
      ) : null}
    </>
  );

  if (!tool.href) {
    return (
      <View
        style={[styles.tile, styles.tileDisabled]}
        accessible
        accessibilityState={{ disabled: true }}
        accessibilityLabel={`${t(tool.title)}, ${t('explore.phase', { phase: tool.phase ?? 0 })}`}
      >
        {body}
      </View>
    );
  }

  const href = tool.href;
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={t(tool.title)}
      style={({ pressed }) => [styles.tile, pressed ? styles.tilePressed : null]}
    >
      {body}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.spacing.sm,
  },
  tile: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    padding: t.spacing.md,
    gap: t.spacing.xs,
    minHeight: 132,
  },
  tileDisabled: {
    opacity: 0.6,
  },
  tilePressed: {
    backgroundColor: t.colors.surfacePressed,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: t.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surfaceElevated,
    marginBottom: t.spacing.xs,
  },
  iconEnabled: {
    backgroundColor: t.colors.accentSoft,
  },
  phase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
    marginTop: 'auto',
    paddingTop: t.spacing.xs,
  },
  paragraph: {
    marginTop: t.spacing.xs,
  },
}));
