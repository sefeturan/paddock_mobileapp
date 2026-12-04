import { Pressable, View } from 'react-native';

import { useT } from '@/i18n';
import { makeStyles } from '@/theme';
import type { ConstructorStanding, DriverStanding } from '@/types/domain';
import { formatPoints } from '@/utils/format';
import { AppText } from './AppText';
import { Card } from './Card';
import { PositionCell } from './PositionCell';
import { TeamStripe } from './TeamStripe';

function HeaderRow({ nameLabel }: { nameLabel: string }) {
  const styles = useStyles();
  const { t } = useT();
  return (
    <View style={[styles.row, styles.header]}>
      <View style={styles.pos}>
        <AppText variant="micro" tone="muted">
          {t('common.pos')}
        </AppText>
      </View>
      <AppText variant="micro" tone="muted" style={styles.name}>
        {nameLabel}
      </AppText>
      <AppText variant="micro" tone="muted" style={styles.wins} align="right">
        {t('common.wins')}
      </AppText>
      <AppText variant="micro" tone="muted" style={styles.points} align="right">
        {t('common.pts')}
      </AppText>
    </View>
  );
}

export function DriverStandingsTable({
  entries,
  limit,
  onPressDriver,
}: {
  entries: DriverStanding[];
  limit?: number;
  onPressDriver?: (driverId: string) => void;
}) {
  const styles = useStyles();
  const { t } = useT();
  const rows = limit ? entries.slice(0, limit) : entries;

  return (
    <Card flush>
      <HeaderRow nameLabel={t('common.driver')} />
      {rows.map((entry) => {
        const team = entry.constructors[entry.constructors.length - 1];
        return (
          <Pressable
            key={entry.driver.id}
            disabled={!onPressDriver}
            onPress={() => onPressDriver?.(entry.driver.id)}
            accessibilityRole={onPressDriver ? 'button' : undefined}
            accessibilityLabel={`${entry.positionText}, ${entry.driver.fullName}, ${formatPoints(entry.points)}`}
            style={({ pressed }) => [styles.row, styles.divider, pressed ? styles.pressed : null]}
          >
            <PositionCell position={entry.position} label={entry.position === null ? entry.positionText : undefined} />
            <TeamStripe constructorId={team?.id} />
            <View style={styles.name}>
              <AppText variant="bodyStrong" numberOfLines={1}>
                {entry.driver.fullName}
              </AppText>
              <AppText variant="caption" tone="secondary" numberOfLines={1}>
                {entry.constructors.map((c) => c.name).join(' / ') || t('common.none')}
              </AppText>
            </View>
            <AppText variant="body" tone="secondary" style={styles.wins} align="right" tabular>
              {entry.wins}
            </AppText>
            <AppText variant="bodyStrong" style={styles.points} align="right" tabular>
              {formatPoints(entry.points)}
            </AppText>
          </Pressable>
        );
      })}
    </Card>
  );
}

export function ConstructorStandingsTable({ entries, limit }: { entries: ConstructorStanding[]; limit?: number }) {
  const styles = useStyles();
  const { t } = useT();
  const rows = limit ? entries.slice(0, limit) : entries;

  return (
    <Card flush>
      <HeaderRow nameLabel={t('common.team')} />
      {rows.map((entry) => (
        <View
          key={entry.constructor.id}
          style={[styles.row, styles.divider]}
          accessible
          accessibilityLabel={`${entry.positionText}, ${entry.constructor.name}, ${formatPoints(entry.points)}`}
        >
          <PositionCell position={entry.position} label={entry.position === null ? entry.positionText : undefined} />
          <TeamStripe constructorId={entry.constructor.id} />
          <View style={styles.name}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {entry.constructor.name}
            </AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {entry.constructor.nationality}
            </AppText>
          </View>
          <AppText variant="body" tone="secondary" style={styles.wins} align="right" tabular>
            {entry.wins}
          </AppText>
          <AppText variant="bodyStrong" style={styles.points} align="right" tabular>
            {formatPoints(entry.points)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.sm + 2,
  },
  header: {
    paddingVertical: t.spacing.sm,
    backgroundColor: t.colors.surfaceElevated,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
  pressed: {
    backgroundColor: t.colors.surfacePressed,
  },
  pos: {
    width: 30,
    alignItems: 'center',
  },
  name: {
    flex: 1,
    gap: 1,
  },
  wins: {
    width: 44,
  },
  points: {
    width: 52,
  },
}));
