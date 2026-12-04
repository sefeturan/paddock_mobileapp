import { router } from 'expo-router';
import { useState } from 'react';

import {
  AppText,
  ConstructorStandingsTable,
  DriverStandingsTable,
  QueryBoundary,
  Screen,
  SeasonPicker,
  SegmentedControl,
} from '@/components';
import { useConstructorStandings, useDriverStandings } from '@/hooks/useF1Queries';
import { useRefresh } from '@/hooks/useRefresh';
import { useT } from '@/i18n';
import { useSeasonStore } from '@/stores/seasonStore';

type Championship = 'drivers' | 'constructors';

export function StandingsScreen() {
  const { t } = useT();
  const season = useSeasonStore((state) => state.season);
  const setSeason = useSeasonStore((state) => state.setSeason);
  const [championship, setChampionship] = useState<Championship>('drivers');

  const drivers = useDriverStandings(season, championship === 'drivers');
  const constructors = useConstructorStandings(season, championship === 'constructors');
  const active = championship === 'drivers' ? drivers : constructors;
  const { refreshing, onRefresh } = useRefresh(active.refetch);

  const round = active.data?.round;

  return (
    <Screen
      withTopInset
      title={t('standings.title')}
      subtitle={`${t('common.seasonValue', { season })}${round ? ` · ${t('common.afterRound', { round })}` : ''}`}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <SeasonPicker value={season} onChange={setSeason} />
      <SegmentedControl
        value={championship}
        onChange={setChampionship}
        options={[
          { value: 'drivers', label: t('standings.drivers') },
          { value: 'constructors', label: t('standings.constructors') },
        ]}
      />

      {championship === 'drivers' ? (
        <QueryBoundary
          query={drivers}
          isEmpty={(data) => data.entries.length === 0}
          emptyTitle={t('standings.empty', { season })}
          emptyIcon="trophy-outline"
        >
          {(data) => (
            <DriverStandingsTable
              entries={data.entries}
              onPressDriver={(driverId) => router.push(`/drivers/${driverId}?season=${season}`)}
            />
          )}
        </QueryBoundary>
      ) : (
        <QueryBoundary
          query={constructors}
          isEmpty={(data) => data.entries.length === 0}
          emptyTitle={t('standings.empty', { season })}
          emptyIcon="trophy-outline"
        >
          {(data) => <ConstructorStandingsTable entries={data.entries} />}
        </QueryBoundary>
      )}

      <AppText variant="caption" tone="muted" align="center">
        {t('explore.attribution')}
      </AppText>
    </Screen>
  );
}
