import type { ReactNode } from 'react';
import { View } from 'react-native';

import { makeStyles } from '@/theme';
import { AppText } from './AppText';

/** A labelled number, laid out in rows by StatGrid. */
export function StatTile({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.tile}>
      <AppText variant="title" tone={highlight ? 'accent' : 'primary'} tabular numberOfLines={1}>
        {value}
      </AppText>
      <AppText variant="micro" tone="muted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <View style={styles.grid}>{children}</View>;
}

const useStyles = makeStyles((t) => ({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.spacing.sm,
  },
  tile: {
    flexGrow: 1,
    flexBasis: '30%',
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    paddingVertical: t.spacing.md,
    paddingHorizontal: t.spacing.md,
    gap: t.spacing.xxs,
  },
}));
