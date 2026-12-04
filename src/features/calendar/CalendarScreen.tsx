import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { AppText, EmptyState, QueryBoundary, Screen, SeasonPicker, SegmentedControl } from '@/components';
import { useSchedule, useSeasonWinners } from '@/hooks/useF1Queries';
import { useNow } from '@/hooks/useNow';
import { useRefresh } from '@/hooks/useRefresh';
import { useDateContext, useT } from '@/i18n';
import { useSeasonStore } from '@/stores/seasonStore';
import type { RaceWeekend } from '@/types/domain';
import { formatMonth } from '@/utils/date';
import { shortDriverName } from '@/utils/format';
import { findNextWeekend, getWeekendStatus, type WeekendStatus } from '@/utils/sessions';
import { RaceCalendarItem } from './RaceCalendarItem';

type Filter = 'all' | 'upcoming' | 'completed';

interface MonthGroup {
  month: string;
  weekends: { weekend: RaceWeekend; status: WeekendStatus }[];
}

export function CalendarScreen() {
  const { t, locale } = useT();
  const dateCtx = useDateContext();
  const now = useNow(30_000);
  const season = useSeasonStore((state) => state.season);
  const setSeason = useSeasonStore((state) => state.setSeason);
  const [filter, setFilter] = useState<Filter>('all');

  const schedule = useSchedule(season);
  const winners = useSeasonWinners(season);
  const { refreshing, onRefresh } = useRefresh(schedule.refetch, winners.refetch);

  const winnerByRace = useMemo(() => {
    const map = new Map<string, string>();
    for (const { race, results } of winners.data ?? []) {
      const winner = results[0];
      if (winner) map.set(race.id, shortDriverName(winner.driver));
    }
    return map;
  }, [winners.data]);

  const { groups, nextId, total } = useMemo(() => {
    const races = schedule.data ?? [];
    const next = findNextWeekend(races, now);
    const withStatus = races.map((weekend) => ({ weekend, status: getWeekendStatus(weekend, now) }));
    const filtered = withStatus.filter(({ status }) =>
      filter === 'all' ? true : filter === 'completed' ? status === 'completed' : status !== 'completed',
    );

    const byMonth: MonthGroup[] = [];
    for (const item of filtered) {
      const month = formatMonth(item.weekend.date, locale);
      const last = byMonth[byMonth.length - 1];
      if (last && last.month === month) last.weekends.push(item);
      else byMonth.push({ month, weekends: [item] });
    }
    return { groups: byMonth, nextId: next?.id ?? null, total: races.length };
  }, [schedule.data, filter, now, locale]);

  return (
    <Screen
      withTopInset
      title={t('calendar.title')}
      subtitle={schedule.data ? t('calendar.raceCount', { count: total }) : undefined}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <SeasonPicker value={season} onChange={setSeason} />
      <SegmentedControl
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: t('calendar.filterAll') },
          { value: 'upcoming', label: t('calendar.filterUpcoming') },
          { value: 'completed', label: t('calendar.filterCompleted') },
        ]}
      />
      <AppText variant="caption" tone="muted">
        {t('calendar.timesIn', { zone: dateCtx.zoneLabel })}
      </AppText>

      <QueryBoundary
        query={schedule}
        isEmpty={(races) => races.length === 0}
        emptyTitle={t('calendar.emptySeason', { season })}
        emptyIcon="calendar-outline"
      >
        {() =>
          groups.length === 0 ? (
            <EmptyState title={t('calendar.emptyFilter')} icon="search-outline" />
          ) : (
            <View style={{ gap: 20 }}>
              {groups.map((group) => (
                <View key={group.month} style={{ gap: 10 }}>
                  <AppText variant="micro" tone="muted">
                    {group.month}
                  </AppText>
                  {group.weekends.map(({ weekend, status }) => (
                    <RaceCalendarItem
                      key={weekend.id}
                      weekend={weekend}
                      status={status}
                      isNext={weekend.id === nextId}
                      winnerName={winnerByRace.get(weekend.id)}
                      now={now}
                      onPress={() => router.push(`/races/${weekend.id}`)}
                    />
                  ))}
                </View>
              ))}
            </View>
          )
        }
      </QueryBoundary>
    </Screen>
  );
}
