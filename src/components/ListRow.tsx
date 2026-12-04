import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { makeStyles, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  /** Shows a chevron; defaults to true when the row is pressable. */
  chevron?: boolean;
  /** Draws a divider above the row (all rows except the first in a card). */
  divider?: boolean;
  accessibilityLabel?: string;
}

/** Standard row used inside cards: [left] title/subtitle [right] [chevron]. */
export function ListRow({
  title,
  subtitle,
  left,
  right,
  onPress,
  chevron,
  divider = false,
  accessibilityLabel,
}: ListRowProps) {
  const styles = useStyles();
  const theme = useTheme();
  const showChevron = chevron ?? Boolean(onPress);

  const content = (
    <>
      {left}
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="secondary" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
      {showChevron ? <Ionicons name="chevron-forward" size={16} color={theme.colors.textMuted} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.row, divider ? styles.divider : null]}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [styles.row, divider ? styles.divider : null, pressed ? styles.pressed : null]}
    >
      {content}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.md,
    minHeight: 56,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
  pressed: {
    backgroundColor: t.colors.surfacePressed,
  },
  text: {
    flex: 1,
    gap: 2,
  },
}));
