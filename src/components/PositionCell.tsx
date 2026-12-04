import { View } from 'react-native';

import { useTheme } from '@/theme';
import { AppText } from './AppText';

/** Fixed-width position number; P1–P3 use gold, silver and bronze. */
export function PositionCell({
  position,
  label,
  width = 30,
}: {
  position: number | null;
  label?: string;
  width?: number;
}) {
  const theme = useTheme();
  const podium: Record<number, string> = {
    1: theme.colors.gold,
    2: theme.colors.silver,
    3: theme.colors.bronze,
  };
  const color = position !== null ? podium[position] : undefined;

  return (
    <View style={{ width, alignItems: 'center' }}>
      <AppText variant="bodyStrong" color={color} tone={position === null ? 'muted' : 'primary'} tabular>
        {label ?? (position !== null ? String(position) : '–')}
      </AppText>
    </View>
  );
}
