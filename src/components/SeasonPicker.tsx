import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView } from 'react-native';

import { SEASONS } from '@/constants/config';
import { makeStyles } from '@/theme';
import { AppText } from './AppText';

const CHIP_WIDTH = 64;
const CHIP_GAP = 8;

export interface SeasonPickerProps {
  value: number;
  onChange: (season: number) => void;
  seasons?: number[];
}

/** Horizontal year selector, newest first; keeps the selected year in view. */
export function SeasonPicker({ value, onChange, seasons = SEASONS }: SeasonPickerProps) {
  const styles = useStyles();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const index = seasons.indexOf(value);
    if (index < 0) return;
    const x = Math.max(0, index * (CHIP_WIDTH + CHIP_GAP) - CHIP_WIDTH);
    scrollRef.current?.scrollTo({ x, animated: true });
  }, [value, seasons]);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      style={styles.scroll}
    >
      {seasons.map((season) => {
        const selected = season === value;
        return (
          <Pressable
            key={season}
            onPress={() => onChange(season)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={String(season)}
            style={[styles.chip, selected ? styles.chipSelected : null]}
          >
            <AppText variant="captionStrong" tone={selected ? 'onAccent' : 'secondary'} tabular>
              {season}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  scroll: {
    marginHorizontal: -t.spacing.lg,
    flexGrow: 0,
  },
  content: {
    paddingHorizontal: t.spacing.lg,
    gap: CHIP_GAP,
  },
  chip: {
    width: CHIP_WIDTH,
    alignItems: 'center',
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  chipSelected: {
    backgroundColor: t.colors.accent,
    borderColor: t.colors.accent,
  },
}));
