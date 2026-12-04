import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { makeStyles } from '@/theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Removes inner padding, for cards whose rows draw their own padding. */
  flush?: boolean;
  /** Highlights the card with the accent border (e.g. the next race). */
  highlighted?: boolean;
  accessibilityLabel?: string;
}

export function Card({ children, onPress, style, flush = false, highlighted = false, accessibilityLabel }: CardProps) {
  const styles = useStyles();
  const base = [styles.card, flush ? null : styles.padded, highlighted ? styles.highlighted : null, style];

  if (!onPress) {
    return <View style={base}>{children}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [...base, pressed ? styles.pressed : null]}
    >
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    overflow: 'hidden',
  },
  padded: {
    padding: t.spacing.lg,
  },
  highlighted: {
    borderColor: t.colors.accent,
  },
  pressed: {
    backgroundColor: t.colors.surfacePressed,
  },
}));
