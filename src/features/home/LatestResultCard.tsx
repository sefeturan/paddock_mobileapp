import { View } from 'react-native';

import { AppText, Card, DriverAvatar, PositionCell } from '@/components';
import { useT } from '@/i18n';
import { makeStyles } from '@/theme';
import type { RaceWithResults } from '@/types/domain';
import { formatLongDate } from '@/utils/date';

/** Podium of the most recent race, with a link to the full classification. */
export function LatestResultCard({ data, onPress }: { data: RaceWithResults; onPress: () => void }) {
  const styles = useStyles();
  const { t, locale } = useT();
  const podium = data.results.filter((r) => r.position !== null && r.position <= 3).slice(0, 3);

  return (
    <Card flush onPress={onPress} accessibilityLabel={`${t('home.latestResult')}: ${data.race.name}`}>
      <View style={styles.header}>
        <AppText variant="micro" tone="muted">
          {t('common.round', { round: data.race.round })}
        </AppText>
        <AppText variant="heading">{data.race.name}</AppText>
        <AppText variant="caption" tone="secondary">
          {formatLongDate(data.race.date, locale)}
        </AppText>
      </View>
      {podium.map((result) => (
        <View key={result.driver.id} style={styles.row}>
          <PositionCell position={result.position} />
          <DriverAvatar driver={result.driver} constructorId={result.constructor.id} size={36} />
          <View style={styles.text}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {result.driver.fullName}
            </AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {result.constructor.name}
            </AppText>
          </View>
          <AppText variant="caption" tone="secondary" tabular>
            {result.time ?? result.status}
          </AppText>
        </View>
      ))}
      <View style={styles.footer}>
        <AppText variant="captionStrong" tone="accent">
          {t('home.fullResult')}
        </AppText>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    padding: t.spacing.lg,
    paddingBottom: t.spacing.md,
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
  text: {
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
    paddingVertical: t.spacing.md,
    alignItems: 'center',
  },
}));
