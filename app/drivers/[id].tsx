import { useLocalSearchParams } from 'expo-router';

import { DriverProfileScreen } from '@/features/drivers/DriverProfileScreen';
import { FIRST_SEASON, CURRENT_SEASON } from '@/constants/config';

/** /drivers/max_verstappen?season=2026 */
export default function DriverRoute() {
  const { id, season } = useLocalSearchParams<{ id: string; season?: string }>();
  const parsedSeason = season ? Number(season) : undefined;
  const validSeason =
    parsedSeason !== undefined && parsedSeason >= FIRST_SEASON && parsedSeason <= CURRENT_SEASON
      ? parsedSeason
      : undefined;

  return <DriverProfileScreen key={id} driverId={id ?? ''} initialSeason={validSeason} />;
}
