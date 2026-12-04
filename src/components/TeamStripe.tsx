import { View } from 'react-native';

import { getTeamColor } from '@/constants/teamColors';

/** Thin vertical bar in the team colour, used at the start of table rows. */
export function TeamStripe({
  constructorId,
  height = 28,
}: {
  constructorId: string | null | undefined;
  height?: number;
}) {
  return <View style={{ width: 4, height, borderRadius: 2, backgroundColor: getTeamColor(constructorId) }} />;
}
