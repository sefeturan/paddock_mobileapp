import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';

import { AppText, Badge, DriverAvatar, Screen } from '@/components';
import { CURRENT_SEASON, FIRST_SEASON, SEASONS } from '@/constants/config';
import { useDriverChampion, useSchedule } from '@/hooks/useF1Queries';
import { useNow } from '@/hooks/useNow';
import { useT } from '@/i18n';
import { makeStyles, useTheme } from '@/theme';
import { isScheduleComplete } from '@/utils/sessions';

/**
 * Season archive. Each row loads its own champion lazily (one small request per
 * season), and FlatList only mounts the rows on screen, so scrolling drives the
 * requests instead of firing all of them at once.
 */
export function HistoryScreen() {
  const styles = useStyles();
  const { t } = useT();

  return (
    <Screen
      withTopInset
      scroll={false}
      title={t('history.title')}
      subtitle={t('history.subtitle', { first: FIRST_SEASON })}
    >
      <FlatList
        data={SEASONS}
        keyExtractor={(season) => String(season)}
        renderItem={({ item }) => <SeasonRow season={item} />}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        initialNumToRender={10}
        windowSize={5}
      />
    </Screen>
  );
}

function SeasonRow({ season }: { season: number }) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useT();
  const champion = useDriverChampion(season);
  // Only the current season can still be running; its schedule is usually cached from Home.
  const schedule = useSchedule(CURRENT_SEASON);
  const now = useNow(60_000);

  const isCurrent = season === CURRENT_SEASON;
  const complete = !isCurrent || (schedule.data ? isScheduleComplete(schedule.data, now) : false);
  const standing = champion.data?.standing;
  const team = standing?.constructors[standing.constructors.length - 1];

  return (
    <Pressable
      onPress={() => router.push(`/seasons/${season}`)}
      accessibilityRole="button"
      accessibilityLabel={`${season}${standing ? `, ${standing.driver.fullName}` : ''}`}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      <AppText variant="title" tabular style={styles.year}>
        {season}
      </AppText>

      <View style={styles.champion}>
        {champion.isPending ? (
          <ActivityIndicator color={theme.colors.textMuted} />
        ) : champion.isError ? (
          <AppText variant="caption" tone="muted">
            {t('errors.title')}
          </AppText>
        ) : standing ? (
          <>
            <DriverAvatar driver={standing.driver} constructorId={team?.id} size={36} />
            <View style={styles.championText}>
              <Badge
                label={complete ? t('history.champion') : t('history.leader')}
                tone={complete ? 'accent' : 'info'}
              />
              <AppText variant="bodyStrong" numberOfLines={1}>
                {standing.driver.fullName}
              </AppText>
              <AppText variant="caption" tone="secondary" numberOfLines={1}>
                {team?.name ?? ''}
              </AppText>
            </View>
          </>
        ) : (
          <AppText variant="caption" tone="muted">
            {t('history.notStarted')}
          </AppText>
        )}
      </View>

      <Ionicons name="chevron-forward" size={16} color={theme.colors.textMuted} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  list: {
    paddingHorizontal: t.spacing.lg,
    paddingBottom: t.spacing.xxxl,
  },
  separator: {
    height: t.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    padding: t.spacing.md,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
    minHeight: 76,
  },
  pressed: {
    backgroundColor: t.colors.surfacePressed,
  },
  year: {
    width: 64,
  },
  champion: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
  },
  championText: {
    flex: 1,
    gap: 2,
  },
}));
