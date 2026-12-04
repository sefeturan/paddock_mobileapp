import { View } from 'react-native';

import { AppText, Badge, Card, Countdown } from '@/components';
import { useDateContext, useT } from '@/i18n';
import { makeStyles, useTheme } from '@/theme';
import type { RaceWeekend } from '@/types/domain';
import { formatDateRange, formatWeekdayTime } from '@/utils/date';
import { findNextSession, getSessionStatus, weekendStartDate } from '@/utils/sessions';

export function NextRaceCard({ weekend, now, onPress }: { weekend: RaceWeekend; now: number; onPress: () => void }) {
  const styles = useStyles();
  const theme = useTheme();
  const { t, locale } = useT();
  const dateCtx = useDateContext();

  const nextSession = findNextSession(weekend, now);
  const nextStatus = nextSession ? getSessionStatus(nextSession, now) : null;

  return (
    <Card highlighted onPress={onPress} accessibilityLabel={`${t('home.nextRace')}: ${weekend.name}`}>
      <View style={styles.topRow}>
        <AppText variant="micro" tone="accent">
          {t('home.nextRace')}
        </AppText>
        <View style={styles.badges}>
          {weekend.hasSprint ? <Badge label={t('common.sprint')} tone="warning" /> : null}
          <Badge label={t('common.round', { round: weekend.round })} tone="neutral" />
        </View>
      </View>

      <AppText variant="title" style={styles.name}>
        {weekend.name}
      </AppText>
      <AppText variant="caption" tone="secondary">
        {weekend.circuit.name} · {weekend.circuit.locality}, {weekend.circuit.country}
      </AppText>
      <AppText variant="captionStrong" style={styles.dates}>
        {formatDateRange(weekendStartDate(weekend), weekend.date, locale)}
      </AppText>

      {nextSession ? (
        <View style={styles.countdownBlock}>
          {nextStatus === 'in_progress' ? (
            <View style={styles.liveRow}>
              <View style={[styles.dot, { backgroundColor: theme.colors.success }]} />
              <AppText variant="bodyStrong">
                {t('home.inProgress', { session: t(`session.${nextSession.type}`) })}
              </AppText>
            </View>
          ) : (
            <>
              <AppText variant="caption" tone="secondary">
                {t('home.startsIn', { session: t(`session.${nextSession.type}`) })}
              </AppText>
              {nextSession.startsAt ? (
                <Countdown targetIso={nextSession.startsAt} now={now} />
              ) : (
                <AppText variant="bodyStrong">{t('common.tbc')}</AppText>
              )}
            </>
          )}
        </View>
      ) : null}

      <View style={styles.sessions}>
        <AppText variant="micro" tone="muted">
          {t('home.weekendSchedule')}
        </AppText>
        {weekend.sessions.map((session) => {
          const status = getSessionStatus(session, now);
          return (
            <View key={session.type} style={styles.sessionRow}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      status === 'completed'
                        ? theme.colors.textMuted
                        : status === 'in_progress'
                          ? theme.colors.success
                          : theme.colors.accent,
                  },
                ]}
              />
              <AppText
                variant="caption"
                tone={status === 'completed' ? 'muted' : 'primary'}
                style={styles.sessionName}
              >
                {t(`session.${session.type}`)}
              </AppText>
              <AppText variant="caption" tone={status === 'completed' ? 'muted' : 'secondary'} tabular>
                {session.startsAt ? formatWeekdayTime(session.startsAt, dateCtx) : t('common.tbc')}
              </AppText>
            </View>
          );
        })}
        <AppText variant="caption" tone="muted" style={styles.zone}>
          {t('calendar.timesIn', { zone: dateCtx.zoneLabel })}
        </AppText>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badges: {
    flexDirection: 'row',
    gap: t.spacing.xs,
  },
  name: {
    marginTop: t.spacing.sm,
  },
  dates: {
    marginTop: t.spacing.xs,
  },
  countdownBlock: {
    marginTop: t.spacing.lg,
    gap: t.spacing.sm,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
  },
  sessions: {
    marginTop: t.spacing.lg,
    paddingTop: t.spacing.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
    gap: t.spacing.sm,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
  },
  sessionName: {
    flex: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  zone: {
    marginTop: t.spacing.xxs,
  },
}));
