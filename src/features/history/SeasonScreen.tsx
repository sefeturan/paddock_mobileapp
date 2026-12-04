import { router, Stack } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Card,
  ConstructorStandingsTable,
  DriverAvatar,
  DriverStandingsTable,
  QueryBoundary,
  Screen,
  SectionHeader,
  StatGrid,
  StatTile,
  TeamStripe,
} from '@/components';
import { useConstructorStandings, useDriverStandings, useSchedule, useSeasonWinners } from '@/hooks/useF1Queries';
import { useNow } from '@/hooks/useNow';
import { useRefresh } from '@/hooks/useRefresh';
import { useT } from '@/i18n';
import { useSeasonStore } from '@/stores/seasonStore';
import { makeStyles } from '@/theme';
import { last } from '@/utils/array';
import { formatPoints, shortDriverName } from '@/utils/format';
import { isScheduleComplete, weekendStartDate } from '@/utils/sessions';
import { RaceListCard, type RaceListItem } from '../home/RaceListCard';

export function SeasonScreen({ season }: { season: number }) {
  const styles = useStyles();
  const { t } = useT();
  const now = useNow(60_000);
  const setSeason = useSeasonStore((state) => state.setSeason);

  const schedule = useSchedule(season);
  const winners = useSeasonWinners(season);
  const drivers = useDriverStandings(season);
  const constructors = useConstructorStandings(season);
  const { refreshing, onRefresh } = useRefresh(
    schedule.refetch,
    winners.refetch,
    drivers.refetch,
    constructors.refetch,
  );

  const complete = schedule.data ? isScheduleComplete(schedule.data, now) : false;
  const champion = drivers.data?.entries[0];
  const constructorChampion = constructors.data?.entries[0];

  const raceItems = useMemo<RaceListItem[]>(() => {
    const winnerByRace = new Map((winners.data ?? []).map((w) => [w.race.id, w.results[0]]));
    return (schedule.data ?? []).map((weekend) => {
      const winner = winnerByRace.get(weekend.id);
      return {
        id: weekend.id,
        round: weekend.round,
        name: weekend.name,
        startDate: weekendStartDate(weekend),
        endDate: weekend.date,
        detail: winner ? `${shortDriverName(winner.driver)} · ${winner.constructor.name}` : t('season.notRun'),
      };
    });
  }, [schedule.data, winners.data, t]);

  const differentWinners = new Set((winners.data ?? []).map((w) => w.results[0]?.driver.id).filter(Boolean)).size;

  const openFullStandings = () => {
    setSeason(season);
    router.navigate('/standings');
  };

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <Stack.Screen options={{ title: t('season.title', { season }) }} />

      <View style={styles.champions}>
        <Card style={styles.championCard}>
          <AppText variant="micro" tone={complete ? 'accent' : 'muted'}>
            {complete ? t('season.champion') : t('season.leader')}
          </AppText>
          {champion ? (
            <View style={styles.championBody}>
              <DriverAvatar driver={champion.driver} constructorId={last(champion.constructors)?.id} size={44} />
              <AppText variant="bodyStrong" numberOfLines={2}>
                {champion.driver.fullName}
              </AppText>
              <AppText variant="caption" tone="secondary" tabular>
                {t('common.pointsValue', { points: formatPoints(champion.points) })}
              </AppText>
            </View>
          ) : (
            <AppText variant="caption" tone="muted">
              {drivers.isPending ? t('common.loading') : t('common.none')}
            </AppText>
          )}
        </Card>
        <Card style={styles.championCard}>
          <AppText variant="micro" tone={complete ? 'accent' : 'muted'}>
            {complete ? t('season.constructorChampion') : t('season.constructorLeader')}
          </AppText>
          {constructorChampion ? (
            <View style={styles.championBody}>
              <TeamStripe constructorId={constructorChampion.constructor.id} height={44} />
              <AppText variant="bodyStrong" numberOfLines={2}>
                {constructorChampion.constructor.name}
              </AppText>
              <AppText variant="caption" tone="secondary" tabular>
                {t('common.pointsValue', { points: formatPoints(constructorChampion.points) })}
              </AppText>
            </View>
          ) : (
            <AppText variant="caption" tone="muted">
              {constructors.isPending ? t('common.loading') : t('common.none')}
            </AppText>
          )}
        </Card>
      </View>

      <StatGrid>
        <StatTile label={t('season.races')} value={schedule.data ? String(schedule.data.length) : '–'} />
        <StatTile label={t('season.completed')} value={winners.data ? String(winners.data.length) : '–'} />
        <StatTile label={t('season.differentWinners')} value={winners.data ? String(differentWinners) : '–'} />
      </StatGrid>

      <SectionHeader title={t('season.calendar')} />
      <QueryBoundary
        query={schedule}
        compact
        isEmpty={(data) => data.length === 0}
        emptyTitle={t('calendar.emptySeason', { season })}
        emptyIcon="calendar-outline"
      >
        {() => <RaceListCard items={raceItems} onPressRace={(raceId) => router.push(`/races/${raceId}`)} />}
      </QueryBoundary>

      <SectionHeader
        title={t('season.driverStandings')}
        actionLabel={t('season.fullStandings')}
        onAction={openFullStandings}
      />
      <QueryBoundary
        query={drivers}
        compact
        isEmpty={(data) => data.entries.length === 0}
        emptyTitle={t('standings.empty', { season })}
      >
        {(data) => (
          <DriverStandingsTable
            entries={data.entries}
            limit={10}
            onPressDriver={(driverId) => router.push(`/drivers/${driverId}?season=${season}`)}
          />
        )}
      </QueryBoundary>

      <SectionHeader title={t('season.constructorStandings')} />
      <QueryBoundary
        query={constructors}
        compact
        isEmpty={(data) => data.entries.length === 0}
        emptyTitle={t('standings.empty', { season })}
      >
        {(data) => <ConstructorStandingsTable entries={data.entries} limit={5} />}
      </QueryBoundary>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  champions: {
    flexDirection: 'row',
    gap: t.spacing.sm,
  },
  championCard: {
    flex: 1,
    gap: t.spacing.sm,
  },
  championBody: {
    gap: t.spacing.xs,
  },
}));
