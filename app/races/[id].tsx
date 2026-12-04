import { useLocalSearchParams } from 'expo-router';

import { EmptyState, Screen } from '@/components';
import { RaceDetailScreen } from '@/features/race/RaceDetailScreen';
import { useT } from '@/i18n';
import { parseRaceId } from '@/utils/raceId';

/** /races/2026-22 */
export default function RaceRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  const parsed = parseRaceId(id);

  if (!parsed) {
    return (
      <Screen>
        <EmptyState title={t('race.notFound')} icon="search-outline" />
      </Screen>
    );
  }
  // key: a new race id remounts the screen with fresh tab state.
  return <RaceDetailScreen key={id} season={parsed.season} round={parsed.round} />;
}
