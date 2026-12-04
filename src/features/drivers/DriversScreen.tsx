import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Card,
  DriverAvatar,
  EmptyState,
  ListRow,
  QueryBoundary,
  Screen,
  SearchField,
  SeasonPicker,
} from '@/components';
import { useDriverStandings, useSeasonDrivers } from '@/hooks/useF1Queries';
import { useRefresh } from '@/hooks/useRefresh';
import { useT } from '@/i18n';
import { useSeasonStore } from '@/stores/seasonStore';
import type { Constructor, Driver } from '@/types/domain';
import { formatPoints, searchable } from '@/utils/format';

interface DriverRow {
  driver: Driver;
  teams: Constructor[];
  points: number | null;
  position: number | null;
}

export function DriversScreen() {
  const { t } = useT();
  const season = useSeasonStore((state) => state.season);
  const setSeason = useSeasonStore((state) => state.setSeason);
  const [query, setQuery] = useState('');

  const drivers = useSeasonDrivers(season);
  const standings = useDriverStandings(season);
  const { refreshing, onRefresh } = useRefresh(drivers.refetch, standings.refetch);

  /**
   * The drivers endpoint has names but no teams; standings have teams and points.
   * Merge both, ordered by championship position, then by name.
   */
  const rows = useMemo<DriverRow[]>(() => {
    const byId = new Map<string, DriverRow>();
    for (const entry of standings.data?.entries ?? []) {
      byId.set(entry.driver.id, {
        driver: entry.driver,
        teams: entry.constructors,
        points: entry.points,
        position: entry.position,
      });
    }
    for (const driver of drivers.data ?? []) {
      if (!byId.has(driver.id)) byId.set(driver.id, { driver, teams: [], points: null, position: null });
    }
    return [...byId.values()].sort((a, b) => {
      if (a.position !== null && b.position !== null) return a.position - b.position;
      if (a.position !== null) return -1;
      if (b.position !== null) return 1;
      return a.driver.familyName.localeCompare(b.driver.familyName);
    });
  }, [drivers.data, standings.data]);

  const filtered = useMemo(() => {
    const q = searchable(query.trim());
    if (!q) return rows;
    return rows.filter((row) =>
      searchable(
        [row.driver.fullName, row.driver.code ?? '', row.driver.nationality, ...row.teams.map((c) => c.name)].join(' '),
      ).includes(q),
    );
  }, [rows, query]);

  return (
    <Screen
      withTopInset
      title={t('drivers.title')}
      subtitle={drivers.data ? t('drivers.count', { count: rows.length }) : undefined}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <SeasonPicker value={season} onChange={setSeason} />
      <SearchField value={query} onChangeText={setQuery} placeholder={t('drivers.search')} />

      <QueryBoundary
        query={drivers}
        isEmpty={(data) => data.length === 0}
        emptyTitle={t('drivers.empty', { season })}
        emptyIcon="search-outline"
      >
        {() =>
          filtered.length === 0 ? (
            <EmptyState title={t('drivers.noMatch', { query })} icon="search-outline" />
          ) : (
            <Card flush>
              {filtered.map((row, index) => {
                const team = row.teams[row.teams.length - 1];
                return (
                  <ListRow
                    key={row.driver.id}
                    divider={index > 0}
                    title={row.driver.fullName}
                    subtitle={[row.teams.map((c) => c.name).join(' / '), row.driver.nationality]
                      .filter(Boolean)
                      .join(' · ')}
                    left={<DriverAvatar driver={row.driver} constructorId={team?.id} showNumber />}
                    right={
                      row.points !== null ? (
                        <View style={{ alignItems: 'flex-end' }}>
                          <AppText variant="bodyStrong" tabular>
                            {formatPoints(row.points)}
                          </AppText>
                          <AppText variant="micro" tone="muted">
                            {t('common.pts')}
                          </AppText>
                        </View>
                      ) : undefined
                    }
                    onPress={() => router.push(`/drivers/${row.driver.id}?season=${season}`)}
                  />
                );
              })}
            </Card>
          )
        }
      </QueryBoundary>
    </Screen>
  );
}
