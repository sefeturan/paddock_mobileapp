import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Badge,
  Card,
  DriverAvatar,
  EmptyState,
  ListRow,
  PositionCell,
  QueryBoundary,
  Screen,
  SeasonPicker,
  SectionHeader,
  StatGrid,
  StatTile,
} from '@/components';
import { CURRENT_SEASON } from '@/constants/config';
import { useDriver, useDriverSeasonResults, useDriverStandings } from '@/hooks/useF1Queries';
import { useRefresh } from '@/hooks/useRefresh';
import { useT } from '@/i18n';
import { makeStyles } from '@/theme';
import type { RaceWithResults } from '@/types/domain';
import { last } from '@/utils/array';
import { ageOn, formatDayMonth, formatLongDate } from '@/utils/date';
import { formatPoints } from '@/utils/format';

function summarize(races: RaceWithResults[]) {
  const results = races.flatMap((race) => race.results);
  const classified = results.filter((r) => r.classification === 'CLASSIFIED' && r.position !== null);
  const positions = classified.map((r) => r.position as number);
  return {
    entries: results.length,
    wins: positions.filter((p) => p === 1).length,
    podiums: positions.filter((p) => p <= 3).length,
    best: positions.length > 0 ? Math.min(...positions) : null,
    dnfs: results.filter((r) => r.classification === 'DNF').length,
  };
}

export function DriverProfileScreen({ driverId, initialSeason }: { driverId: string; initialSeason?: number }) {
  const styles = useStyles();
  const { t, locale } = useT();
  const [season, setSeason] = useState(initialSeason ?? CURRENT_SEASON);

  const driver = useDriver(driverId);
  const results = useDriverSeasonResults(driverId, season);
  const standings = useDriverStandings(season);
  const { refreshing, onRefresh } = useRefresh(driver.refetch, results.refetch, standings.refetch);

  const summary = useMemo(() => summarize(results.data ?? []), [results.data]);
  const standing = standings.data?.entries.find((entry) => entry.driver.id === driverId) ?? null;
  const latestTeam = last(results.data)?.results[0]?.constructor ?? last(standing?.constructors) ?? null;

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <Stack.Screen options={{ title: driver.data?.familyName ?? '' }} />

      <QueryBoundary
        query={driver}
        isEmpty={(data) => data === null}
        emptyTitle={t('driver.notFound')}
        emptyIcon="search-outline"
      >
        {(data) =>
          data ? (
            <Card>
              <View style={styles.hero}>
                <DriverAvatar driver={data} constructorId={latestTeam?.id} size={84} showNumber />
                <View style={styles.heroText}>
                  <AppText variant="caption" tone="secondary">
                    {data.givenName}
                  </AppText>
                  <AppText variant="title">{data.familyName}</AppText>
                  {latestTeam ? (
                    <AppText variant="captionStrong" tone="accent">
                      {latestTeam.name}
                    </AppText>
                  ) : null}
                </View>
              </View>
              <View style={styles.facts}>
                <Fact label={t('driver.nationality')} value={data.nationality || t('common.none')} />
                <Fact
                  label={t('driver.born')}
                  value={
                    data.dateOfBirth
                      ? `${formatLongDate(data.dateOfBirth, locale)} · ${t('driver.age', { age: ageOn(data.dateOfBirth) })}`
                      : t('common.none')
                  }
                />
                <Fact label={t('driver.number')} value={data.permanentNumber ?? t('common.none')} />
                <Fact label={t('driver.code')} value={data.code ?? t('common.none')} />
              </View>
            </Card>
          ) : null
        }
      </QueryBoundary>

      <SectionHeader title={t('driver.seasons')} />
      <SeasonPicker value={season} onChange={setSeason} />

      <QueryBoundary
        query={results}
        isEmpty={(data) => data.length === 0}
        emptyTitle={t('driver.noResults', { season })}
        emptyIcon="flag-outline"
      >
        {(races) => (
          <>
            {standing ? (
              <Card>
                <View style={styles.championship}>
                  <View>
                    <AppText variant="micro" tone="muted">
                      {t('driver.championship')} · {season}
                    </AppText>
                    <AppText variant="title">
                      {standing.position !== null
                        ? t('driver.position', { position: standing.position })
                        : standing.positionText}
                    </AppText>
                  </View>
                  <View style={styles.championshipPoints}>
                    <AppText variant="title" tabular>
                      {formatPoints(standing.points)}
                    </AppText>
                    <AppText variant="micro" tone="muted">
                      {t('driver.points')}
                    </AppText>
                  </View>
                </View>
              </Card>
            ) : null}

            <StatGrid>
              <StatTile label={t('driver.starts')} value={String(summary.entries)} />
              <StatTile label={t('driver.wins')} value={String(summary.wins)} highlight={summary.wins > 0} />
              <StatTile label={t('driver.podiums')} value={String(summary.podiums)} />
              <StatTile label={t('driver.bestFinish')} value={summary.best !== null ? `P${summary.best}` : '–'} />
              <StatTile label={t('driver.dnfs')} value={String(summary.dnfs)} />
              <StatTile label={t('driver.points')} value={standing ? formatPoints(standing.points) : '–'} />
            </StatGrid>

            <SectionHeader title={t('driver.results')} />
            {races.length === 0 ? (
              <EmptyState title={t('driver.noResults', { season })} />
            ) : (
              <Card flush>
                {races.map(({ race, results: raceResults }, index) => {
                  const result = raceResults[0];
                  if (!result) return null;
                  const unclassified = result.classification !== 'CLASSIFIED';
                  return (
                    <ListRow
                      key={race.id}
                      divider={index > 0}
                      title={race.name}
                      subtitle={`${t('common.roundShort', { round: race.round })} · ${formatDayMonth(race.date, locale)} · ${result.constructor.name}`}
                      left={<PositionCell position={unclassified ? null : result.position} />}
                      right={
                        result.classification !== 'CLASSIFIED' ? (
                          <Badge label={t(`classification.${result.classification}` as const)} />
                        ) : (
                          <AppText variant="captionStrong" tone={result.points > 0 ? 'primary' : 'muted'} tabular>
                            {t('common.pointsValue', { points: formatPoints(result.points) })}
                          </AppText>
                        )
                      }
                      onPress={() => router.push(`/races/${race.id}`)}
                    />
                  );
                })}
              </Card>
            )}
          </>
        )}
      </QueryBoundary>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.fact}>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <AppText variant="captionStrong" style={styles.factValue} align="right">
        {value}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.lg,
  },
  heroText: {
    flex: 1,
    gap: 2,
  },
  facts: {
    marginTop: t.spacing.lg,
    paddingTop: t.spacing.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
    gap: t.spacing.sm,
  },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.spacing.md,
  },
  factValue: {
    flex: 1,
  },
  championship: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  championshipPoints: {
    alignItems: 'flex-end',
  },
}));
