import { View } from 'react-native';

import { countdownParts } from '@/hooks/useNow';
import { useT } from '@/i18n';
import { makeStyles } from '@/theme';
import { AppText } from './AppText';

/** Days / hours / minutes / seconds until `targetIso`. `now` comes from useNow(). */
export function Countdown({ targetIso, now }: { targetIso: string; now: number }) {
  const styles = useStyles();
  const { t } = useT();
  const parts = countdownParts(targetIso, now);

  const units: { value: number; label: string }[] = [
    { value: parts.days, label: t('countdown.days') },
    { value: parts.hours, label: t('countdown.hours') },
    { value: parts.minutes, label: t('countdown.minutes') },
    { value: parts.seconds, label: t('countdown.seconds') },
  ];

  return (
    <View style={styles.row} accessibilityRole="timer">
      {units.map((unit) => (
        <View key={unit.label} style={styles.unit}>
          <AppText variant="title" tabular>
            {String(unit.value).padStart(2, '0')}
          </AppText>
          <AppText variant="micro" tone="muted">
            {unit.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    gap: t.spacing.sm,
  },
  unit: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
}));
