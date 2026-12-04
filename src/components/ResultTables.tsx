import { Pressable, View } from 'react-native';

import { useT } from '@/i18n';
import { makeStyles } from '@/theme';
import type { QualifyingResult, RaceResult } from '@/types/domain';
import { driverCode, formatPoints } from '@/utils/format';
import { AppText } from './AppText';
import { Badge } from './Badge';
import { Card } from './Card';
import { PositionCell } from './PositionCell';
import { TeamStripe } from './TeamStripe';

/** Race or sprint classification: position, driver, team, time/status, points. */
export function RaceResultsTable({
  results,
  onPressDriver,
  showFastestLap = true,
}: {
  results: RaceResult[];
  onPressDriver?: (driverId: string) => void;
  showFastestLap?: boolean;
}) {
  const styles = useStyles();
  const { t } = useT();

  return (
    <Card flush>
      <View style={[styles.row, styles.header]}>
        <View style={styles.pos}>
          <AppText variant="micro" tone="muted">
            {t('common.pos')}
          </AppText>
        </View>
        <AppText variant="micro" tone="muted" style={styles.name}>
          {t('common.driver')}
        </AppText>
        <AppText variant="micro" tone="muted" style={styles.time} align="right">
          {t('common.time')}
        </AppText>
        <AppText variant="micro" tone="muted" style={styles.points} align="right">
          {t('common.pts')}
        </AppText>
      </View>

      {results.map((result) => {
        const unclassified = result.classification !== 'CLASSIFIED';
        const fastest = showFastestLap && result.fastestLapRank === 1;
        return (
          <Pressable
            key={`${result.driver.id}-${result.positionText}-${result.carNumber ?? ''}`}
            disabled={!onPressDriver}
            onPress={() => onPressDriver?.(result.driver.id)}
            accessibilityRole={onPressDriver ? 'button' : undefined}
            style={({ pressed }) => [styles.row, styles.divider, pressed ? styles.pressed : null]}
          >
            <PositionCell position={unclassified ? null : result.position} />
            <TeamStripe constructorId={result.constructor.id} />
            <View style={styles.name}>
              <View style={styles.nameLine}>
                <AppText variant="bodyStrong" numberOfLines={1} style={styles.flexShrink}>
                  {result.driver.fullName}
                </AppText>
                {fastest ? <Badge label={t('race.fastestLap')} tone="fastest" /> : null}
              </View>
              <AppText variant="caption" tone="secondary" numberOfLines={1}>
                {result.constructor.name}
                {result.grid !== null ? ` · ${t('race.grid')} ${result.grid === 0 ? 'PL' : result.grid}` : ''}
              </AppText>
            </View>
            <View style={styles.time}>
              {result.classification !== 'CLASSIFIED' ? (
                <View style={styles.statusCell}>
                  <Badge
                    label={t(`classification.${result.classification}` as const)}
                    tone={result.classification === 'DSQ' ? 'danger' : 'neutral'}
                  />
                  <AppText variant="caption" tone="muted" numberOfLines={1} align="right">
                    {result.status}
                  </AppText>
                </View>
              ) : (
                <AppText variant="caption" tone="secondary" numberOfLines={1} align="right" tabular>
                  {result.time ?? result.status}
                </AppText>
              )}
            </View>
            <AppText
              variant="bodyStrong"
              tone={result.points > 0 ? 'primary' : 'muted'}
              style={styles.points}
              align="right"
              tabular
            >
              {formatPoints(result.points)}
            </AppText>
          </Pressable>
        );
      })}
    </Card>
  );
}

/** Qualifying classification with Q1/Q2/Q3 times (older seasons often only have Q1). */
export function QualifyingTable({
  results,
  onPressDriver,
}: {
  results: QualifyingResult[];
  onPressDriver?: (driverId: string) => void;
}) {
  const styles = useStyles();
  const { t } = useT();
  const hasQ2 = results.some((r) => r.q2);
  const hasQ3 = results.some((r) => r.q3);

  return (
    <Card flush>
      <View style={[styles.row, styles.header]}>
        <View style={styles.pos}>
          <AppText variant="micro" tone="muted">
            {t('common.pos')}
          </AppText>
        </View>
        <AppText variant="micro" tone="muted" style={styles.name}>
          {t('common.driver')}
        </AppText>
        <AppText variant="micro" tone="muted" style={styles.q} align="right">
          Q1
        </AppText>
        {hasQ2 ? (
          <AppText variant="micro" tone="muted" style={styles.q} align="right">
            Q2
          </AppText>
        ) : null}
        {hasQ3 ? (
          <AppText variant="micro" tone="muted" style={styles.q} align="right">
            Q3
          </AppText>
        ) : null}
      </View>
      {results.map((result) => (
        <Pressable
          key={`${result.driver.id}-${result.position ?? 'x'}`}
          disabled={!onPressDriver}
          onPress={() => onPressDriver?.(result.driver.id)}
          accessibilityRole={onPressDriver ? 'button' : undefined}
          style={({ pressed }) => [styles.row, styles.divider, pressed ? styles.pressed : null]}
        >
          <PositionCell position={result.position} />
          <TeamStripe constructorId={result.constructor.id} />
          <View style={styles.name}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {driverCode(result.driver)}
            </AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {result.constructor.name}
            </AppText>
          </View>
          <AppText
            variant="caption"
            tone={result.q2 || result.q3 ? 'muted' : 'primary'}
            style={styles.q}
            align="right"
            tabular
          >
            {result.q1 ?? '–'}
          </AppText>
          {hasQ2 ? (
            <AppText variant="caption" tone={result.q3 ? 'muted' : 'primary'} style={styles.q} align="right" tabular>
              {result.q2 ?? ''}
            </AppText>
          ) : null}
          {hasQ3 ? (
            <AppText variant="caption" style={styles.q} align="right" tabular>
              {result.q3 ?? ''}
            </AppText>
          ) : null}
        </Pressable>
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
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
  },
  flexShrink: {
    flexShrink: 1,
  },
  time: {
    width: 92,
    alignItems: 'flex-end',
  },
  statusCell: {
    alignItems: 'flex-end',
    gap: 2,
  },
  points: {
    width: 34,
  },
  q: {
    width: 66,
  },
}));
