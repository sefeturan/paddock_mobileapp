import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Badge,
  Card,
  EmptyState,
  QualifyingTable,
  QueryBoundary,
  RaceResultsTable,
  Screen,
  SegmentedControl,
} from '@/components';
import type { SegmentOption } from '@/components/SegmentedControl';
import { useQualifying, useRaceResults, useRaceWeekend, useSprintResults } from '@/hooks/useF1Queries';
import { useNow } from '@/hooks/useNow';
import { useRefresh } from '@/hooks/useRefresh';
import { useDateContext, useT } from '@/i18n';
import { makeStyles, useTheme } from '@/theme';
import type { RaceWeekend } from '@/types/domain';
import { formatDateRange, formatDateTime } from '@/utils/date';
import { getSessionStatus, getWeekendStatus, weekendStartDate } from '@/utils/sessions';

type RaceTab = 'race' | 'qualifying' | 'sprint' | 'schedule';

export function RaceDetailScreen({ season, round }: { season: number; round: number }) {
  const { t } = useT();
  const now = useNow(30_000);

  const weekend = useRaceWeekend(season, round);
  const hasSprint = weekend.data?.hasSprint ?? false;
  const results = useRaceResults(season, round);
  const qualifying = useQualifying(season, round);
  const sprint = useSprintResults(season, round, hasSprint);

  const [tab, setTab] = useState<RaceTab | null>(null);
  // Default tab: the race classification if it exists, otherwise the schedule.
  useEffect(() => {
    if (tab === null && results.data !== undefined) {
      setTab(results.data.length > 0 ? 'race' : 'schedule');
    }
  }, [results.data, tab]);
  const activeTab: RaceTab = tab ?? 'race';

  const { refreshing, onRefresh } = useRefresh(
    weekend.refetch,
    results.refetch,
    qualifying.refetch,
    // Always four entries, so the hook's dependency list keeps the same length.
    () => (hasSprint ? sprint.refetch() : Promise.resolve()),
  );

  const options: SegmentOption<RaceTab>[] = [
    { value: 'race', label: t('race.tabRace') },
    { value: 'qualifying', label: t('race.tabQualifying') },
    ...(hasSprint ? [{ value: 'sprint' as const, label: t('race.tabSprint') }] : []),
    { value: 'schedule', label: t('race.tabSchedule') },
  ];

  const openDriver = (driverId: string) => router.push(`/drivers/${driverId}?season=${season}`);

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <Stack.Screen options={{ title: weekend.data?.name ?? t('common.round', { round }) }} />

      <QueryBoundary
        query={weekend}
        isEmpty={(data) => data === null}
        emptyTitle={t('race.notFound')}
        emptyIcon="search-outline"
      >
        {(data) => (data ? <RaceHeader weekend={data} now={now} /> : null)}
      </QueryBoundary>

      {weekend.data ? (
        <>
          <SegmentedControl value={activeTab} onChange={setTab} options={options} />

          {activeTab === 'race' ? (
            <QueryBoundary
              query={results}
              isEmpty={(data) => data.length === 0}
              emptyTitle={t('race.noResults')}
              emptyIcon="time-outline"
            >
              {(data) => <RaceResultsTable results={data} onPressDriver={openDriver} />}
            </QueryBoundary>
          ) : null}

          {activeTab === 'qualifying' ? (
            <QueryBoundary
              query={qualifying}
              isEmpty={(data) => data.length === 0}
              emptyTitle={t('race.noResults')}
              emptyIcon="time-outline"
            >
              {(data) => <QualifyingTable results={data} onPressDriver={openDriver} />}
            </QueryBoundary>
          ) : null}

          {activeTab === 'sprint' && hasSprint ? (
            <QueryBoundary
              query={sprint}
              isEmpty={(data) => data.length === 0}
              emptyTitle={t('race.noResults')}
              emptyIcon="time-outline"
            >
              {(data) => <RaceResultsTable results={data} onPressDriver={openDriver} showFastestLap={false} />}
            </QueryBoundary>
          ) : null}

          {activeTab === 'schedule' ? <ScheduleCard weekend={weekend.data} now={now} /> : null}
        </>
      ) : null}
    </Screen>
  );
}

function RaceHeader({ weekend, now }: { weekend: RaceWeekend; now: number }) {
  const styles = useStyles();
  const { t, locale } = useT();
  const status = getWeekendStatus(weekend, now);

  return (
    <Card>
      <View style={styles.badges}>
        <Badge label={t('common.round', { round: weekend.round })} tone="accent" variant="solid" />
        {weekend.hasSprint ? <Badge label={t('common.sprint')} tone="warning" /> : null}
        <Badge
          label={
            status === 'completed'
              ? t('status.completed')
              : status === 'in_progress'
                ? t('status.inProgress')
                : t('status.upcoming')
          }
          tone={status === 'in_progress' ? 'success' : 'neutral'}
        />
      </View>
      <AppText variant="title" style={styles.title}>
        {weekend.name}
      </AppText>
      <AppText variant="captionStrong">{formatDateRange(weekendStartDate(weekend), weekend.date, locale)}</AppText>

      <View style={styles.circuit}>
        <AppText variant="micro" tone="muted">
          {t('race.circuit')}
        </AppText>
        <AppText variant="bodyStrong">{weekend.circuit.name}</AppText>
        <AppText variant="caption" tone="secondary">
          {weekend.circuit.locality}, {weekend.circuit.country}
        </AppText>
        {weekend.circuit.latitude !== null && weekend.circuit.longitude !== null ? (
          <AppText variant="caption" tone="muted" tabular>
            {t('race.coordinates')}: {weekend.circuit.latitude.toFixed(4)}, {weekend.circuit.longitude.toFixed(4)}
          </AppText>
        ) : null}
        <AppText variant="caption" tone="muted" style={styles.mapNote}>
          {t('race.mapComingSoon')}
        </AppText>
      </View>
    </Card>
  );
}

function ScheduleCard({ weekend, now }: { weekend: RaceWeekend; now: number }) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useT();
  const dateCtx = useDateContext();

  if (weekend.sessions.length === 0) {
    return <EmptyState title={t('common.tbc')} icon="calendar-outline" />;
  }

  return (
    <Card flush>
      {weekend.sessions.map((session, index) => {
        const status = getSessionStatus(session, now);
        return (
          <View key={session.type} style={[styles.sessionRow, index > 0 ? styles.divider : null]}>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor:
                    status === 'completed'
                      ? theme.colors.textMuted
                      : status === 'in_progress'
                        ? theme.colors.success
                        : theme.colors.accent,
                },
              ]}
            />
            <View style={styles.sessionText}>
              <AppText variant="bodyStrong">{t(`session.${session.type}`)}</AppText>
              <AppText variant="caption" tone="secondary" tabular>
                {session.startsAt ? formatDateTime(session.startsAt, dateCtx) : t('common.tbc')}
              </AppText>
            </View>
            <Badge
              label={
                status === 'completed'
                  ? t('status.completed')
                  : status === 'in_progress'
                    ? t('status.sessionInProgress')
                    : t('status.upcoming')
              }
              tone={status === 'in_progress' ? 'success' : status === 'upcoming' ? 'accent' : 'neutral'}
            />
          </View>
        );
      })}
      <View style={[styles.sessionRow, styles.divider]}>
        <AppText variant="caption" tone="muted">
          {t('calendar.timesIn', { zone: dateCtx.zoneLabel })}
        </AppText>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.spacing.xs,
  },
  title: {
    marginTop: t.spacing.sm,
  },
  circuit: {
    marginTop: t.spacing.lg,
    paddingTop: t.spacing.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
    gap: 2,
  },
  mapNote: {
    marginTop: t.spacing.sm,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
  sessionText: {
    flex: 1,
    gap: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
}));
