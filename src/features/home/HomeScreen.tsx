import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Card,
  ConstructorStandingsTable,
  DriverStandingsTable,
  EmptyState,
  IconButton,
  QueryBoundary,
  Screen,
  SectionHeader,
} from '@/components';
import { CURRENT_SEASON } from '@/constants/config';
import {
  useConstructorStandings,
  useDriverStandings,
  useLatestRaceResults,
  useSchedule,
  useSeasonWinners,
} from '@/hooks/useF1Queries';
import { useNow } from '@/hooks/useNow';
import { useRefresh } from '@/hooks/useRefresh';
import { useT } from '@/i18n';
import { useSeasonStore } from '@/stores/seasonStore';
import { shortDriverName } from '@/utils/format';
import { findNextWeekend, getWeekendStatus, weekendStartDate } from '@/utils/sessions';
import { LatestResultCard } from './LatestResultCard';
import { NextRaceCard } from './NextRaceCard';
import { RaceListCard, type RaceListItem } from './RaceListCard';

const season = CURRENT_SEASON;

export function HomeScreen() {
  const { t } = useT();
  const now = useNow(1000);
  const setSeason = useSeasonStore((state) => state.setSeason);

  const schedule = useSchedule(season);
  const latest = useLatestRaceResults(season);
  const driverStandings = useDriverStandings(season);
  const constructorStandings = useConstructorStandings(season);
  const winners = useSeasonWinners(season);

  const { refreshing, onRefresh } = useRefresh(
    schedule.refetch,
    latest.refetch,
    driverStandings.refetch,
    constructorStandings.refetch,
    winners.refetch,
  );

  // Recomputed once a minute, not every second: the lists only change when a race ends.
  const minute = Math.floor(now / 60_000);
  const { nextWeekend, upcoming } = useMemo(() => {
    const races = schedule.data ?? [];
    const next = findNextWeekend(races, minute * 60_000);
    const later = next
      ? races.filter((w) => w.round > next.round && getWeekendStatus(w, minute * 60_000) === 'upcoming')
      : [];
    return { nextWeekend: next, upcoming: later.slice(0, 3) };
  }, [schedule.data, minute]);

  const upcomingItems: RaceListItem[] = upcoming.map((w) => ({
    id: w.id,
    round: w.round,
    name: w.name,
    startDate: weekendStartDate(w),
    endDate: w.date,
    detail: `${w.circuit.locality}, ${w.circuit.country}`,
  }));

  const recentItems: RaceListItem[] = (winners.data ?? [])
    .slice(-3)
    .reverse()
    .map(({ race, results }) => {
      const winner = results[0];
      return {
        id: race.id,
        round: race.round,
        name: race.name,
        startDate: race.date,
        endDate: race.date,
        detail: winner
          ? `${t('home.winner')}: ${shortDriverName(winner.driver)} · ${winner.constructor.name}`
          : race.circuit.name,
      };
    });

  const openRace = (raceId: string) => router.push(`/races/${raceId}`);
  const openDriver = (driverId: string) => router.push(`/drivers/${driverId}?season=${season}`);
  const openStandings = () => {
    setSeason(season);
    router.navigate('/standings');
  };

  return (
    <Screen
      withTopInset
      title={t('app.name')}
      subtitle={t('common.seasonValue', { season })}
      headerRight={
        <IconButton icon="settings-outline" accessibilityLabel={t('home.openSettings')} onPress={() => router.push('/settings')} />
      }
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <QueryBoundary
        query={schedule}
        isEmpty={(races) => races.length === 0}
        emptyTitle={t('calendar.emptySeason', { season })}
        emptyIcon="calendar-outline"
      >
        {() =>
          nextWeekend ? (
            <NextRaceCard weekend={nextWeekend} now={now} onPress={() => openRace(nextWeekend.id)} />
          ) : (
            <Card>
              <EmptyState
                compact
                icon="trophy-outline"
                title={t('home.seasonComplete', { season })}
                message={t('home.seasonCompleteHint')}
              />
            </Card>
          )
        }
      </QueryBoundary>

      <View style={{ gap: 12 }}>
        <SectionHeader title={t('home.latestResult')} />
        <QueryBoundary
          query={latest}
          compact
          isEmpty={(data) => data === null}
          emptyTitle={t('home.noRaceYet')}
        >
          {(data) => (data ? <LatestResultCard data={data} onPress={() => openRace(data.race.id)} /> : null)}
        </QueryBoundary>
      </View>

      <View style={{ gap: 12 }}>
        <SectionHeader
          title={t('home.driverStandings')}
          caption={driverStandings.data?.round ? t('common.afterRound', { round: driverStandings.data.round }) : undefined}
          actionLabel={t('common.seeAll')}
          onAction={openStandings}
        />
        <QueryBoundary
          query={driverStandings}
          compact
          isEmpty={(data) => data.entries.length === 0}
          emptyTitle={t('standings.empty', { season })}
        >
          {(data) => <DriverStandingsTable entries={data.entries} limit={5} onPressDriver={openDriver} />}
        </QueryBoundary>
      </View>

      <View style={{ gap: 12 }}>
        <SectionHeader
          title={t('home.constructorStandings')}
          actionLabel={t('common.seeAll')}
          onAction={openStandings}
        />
        <QueryBoundary
          query={constructorStandings}
          compact
          isEmpty={(data) => data.entries.length === 0}
          emptyTitle={t('standings.empty', { season })}
        >
          {(data) => <ConstructorStandingsTable entries={data.entries} limit={5} />}
        </QueryBoundary>
      </View>

      {upcomingItems.length > 0 ? (
        <View style={{ gap: 12 }}>
          <SectionHeader
            title={t('home.upcoming')}
            actionLabel={t('common.seeAll')}
            onAction={() => {
              setSeason(season);
              router.navigate('/calendar');
            }}
          />
          <RaceListCard items={upcomingItems} onPressRace={openRace} />
        </View>
      ) : null}

      <View style={{ gap: 12 }}>
        <SectionHeader title={t('home.recent')} />
        <QueryBoundary
          query={winners}
          compact
          isEmpty={(data) => data.length === 0}
          emptyTitle={t('home.noRaceYet')}
        >
          {() => <RaceListCard items={recentItems} onPressRace={openRace} />}
        </QueryBoundary>
      </View>

      <AppText variant="caption" tone="muted" align="center">
        {t('explore.attribution')}
      </AppText>
    </Screen>
  );
}
