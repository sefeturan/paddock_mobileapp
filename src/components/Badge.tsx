import { View } from 'react-native';

import { useTheme, type ColorPalette } from '@/theme';
import { withAlpha } from '@/utils/format';
import { AppText } from './AppText';

export type BadgeTone = 'accent' | 'neutral' | 'success' | 'warning' | 'info' | 'danger' | 'fastest';

const TONE_COLOR: Record<BadgeTone, keyof ColorPalette> = {
  accent: 'accent',
  neutral: 'textSecondary',
  success: 'success',
  warning: 'warning',
  info: 'info',
  danger: 'danger',
  fastest: 'fastestLap',
};

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  /** solid = filled background; soft = tinted background with coloured text. */
  variant?: 'solid' | 'soft';
}

export function Badge({ label, tone = 'neutral', variant = 'soft' }: BadgeProps) {
  const theme = useTheme();
  const color = theme.colors[TONE_COLOR[tone]];
  const solid = variant === 'solid';

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 3,
        borderRadius: theme.radius.pill,
        backgroundColor: solid ? color : withAlpha(color, 0.16),
      }}
    >
      <AppText variant="micro" color={solid ? theme.colors.textOnAccent : color}>
        {label}
      </AppText>
    </View>
  );
}
