import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme, type ColorPalette, type TypographyVariant } from '@/theme';

export type TextTone = 'primary' | 'secondary' | 'muted' | 'accent' | 'success' | 'warning' | 'danger' | 'onAccent';

const TONE_TO_COLOR: Record<TextTone, keyof ColorPalette> = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  muted: 'textMuted',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  onAccent: 'textOnAccent',
};

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
  /** Overrides tone with an exact colour. */
  color?: string;
  /** Fixed-width digits, so numbers line up in tables and countdowns. */
  tabular?: boolean;
  align?: TextStyle['textAlign'];
}

/** The only text component used in the app: every string follows the type scale. */
export function AppText({
  variant = 'body',
  tone = 'primary',
  color,
  tabular = false,
  align,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const typo = theme.typography[variant];

  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: typo.fontSize,
          lineHeight: typo.lineHeight,
          fontWeight: typo.fontWeight,
          letterSpacing: typo.letterSpacing,
          textTransform: typo.textTransform,
          color: color ?? theme.colors[TONE_TO_COLOR[tone]],
          textAlign: align,
          fontVariant: tabular ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
    />
  );
}
