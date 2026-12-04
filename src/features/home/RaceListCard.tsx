import { View } from 'react-native';

import { AppText, Card, ListRow } from '@/components';
import { useT } from '@/i18n';
import { makeStyles } from '@/theme';
import { formatDateRange, formatDayMonth } from '@/utils/date';

export interface RaceListItem {
  id: string;
  round: number;
  name: string;
  /** First and last day of the weekend; equal when only the race day is known. */
  startDate: string;
  endDate: string;
  /** Shown under the name, e.g. the winner or the circuit. */
  detail: string;
}

/** Compact list of races (upcoming or recently completed) used on Home and Season pages. */
export function RaceListCard({ items, onPressRace }: { items: RaceListItem[]; onPressRace: (raceId: string) => void }) {
  const styles = useStyles();
  const { t, locale } = useT();

  return (
    <Card flush>
      {items.map((item, index) => (
        <ListRow
          key={item.id}
          divider={index > 0}
          title={item.name}
          subtitle={item.detail}
          onPress={() => onPressRace(item.id)}
          left={
            <View style={styles.round}>
              <AppText variant="micro" tone="muted">
                {t('common.roundShort', { round: item.round })}
              </AppText>
            </View>
          }
          right={
            <AppText variant="caption" tone="secondary" tabular>
              {item.startDate === item.endDate
                ? formatDayMonth(item.endDate, locale)
                : formatDateRange(item.startDate, item.endDate, locale)}
            </AppText>
          }
        />
      ))}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  round: {
    width: 36,
    height: 36,
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
