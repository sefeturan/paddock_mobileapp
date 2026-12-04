import { useLocalSearchParams } from 'expo-router';

import { EmptyState, Screen } from '@/components';
import { CURRENT_SEASON, FIRST_SEASON } from '@/constants/config';
import { SeasonScreen } from '@/features/history/SeasonScreen';
import { useT } from '@/i18n';

/** /seasons/2008 */
export default function SeasonRoute() {
  const { year } = useLocalSearchParams<{ year: string }>();
  const { t } = useT();
  const season = Number(year);

  if (!Number.isInteger(season) || season < FIRST_SEASON || season > CURRENT_SEASON) {
    return (
      <Screen>
        <EmptyState title={t('calendar.emptySeason', { season: year ?? '?' })} icon="calendar-outline" />
      </Screen>
    );
  }
  return <SeasonScreen key={season} season={season} />;
}
