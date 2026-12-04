import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Badge } from '@/components';
import type { BadgeTone } from '@/components/Badge';
import { useDateContext, useT, type TranslationKey } from '@/i18n';
import { makeStyles, useTheme } from '@/theme';
import type { RaceWeekend } from '@/types/domain';
import { formatDateRange, formatDateTime } from '@/utils/date';
import { getSessionStatus, weekendStartDate, type WeekendStatus } from '@/utils/sessions';

const STATUS_BADGE: Record<WeekendStatus | 'next', { key: TranslationKey; tone: BadgeTone }> = {
  next: { key: 'status.next', tone: 'accent' },
  in_progress: { key: 'status.inProgress', tone: 'success' },
  upcoming: { key: 'status.upcoming', tone: 'neutral' },
  completed: { key: 'status.completed', tone: 'neutral' },
};

export interface RaceCalendarItemProps {
  weekend: RaceWeekend;
  status: WeekendStatus;
  isNext: boolean;
  winnerName?: string;
  now: number;
  onPress: () => void;
}

export function RaceCalendarItem({ weekend, status, isNext, winnerName, now, onPress }: RaceCalendarItemProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { t, locale } = useT();
  const dateCtx = useDateContext();
  const [expanded, setExpanded] = useState(false);

  const badge = STATUS_BADGE[isNext && status === 'upcoming' ? 'next' : status];
  const hasTimes = weekend.sessions.some((s) => s.startsAt !== null);
  const completed = status === 'completed';

  return (
    <View style={[styles.card, isNext ? styles.cardNext : null]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${t('common.round', { round: weekend.round })}, ${weekend.name}`}
        style={({ pressed }) => [styles.main, pressed ? styles.pressed : null]}
      >
        <View style={[styles.round, completed ? styles.roundDone : null]}>
          <AppText variant="micro" tone="muted">
            {t('calendar.roundAbbr')}
          </AppText>
          <AppText variant="heading" tone={completed ? 'secondary' : 'primary'} tabular>
            {weekend.round}
          </AppText>
        </View>

        <View style={styles.info}>
          <View style={styles.badgeRow}>
            <Badge label={t(badge.key)} tone={badge.tone} variant={isNext ? 'solid' : 'soft'} />
            {weekend.hasSprint ? <Badge label={t('common.sprint')} tone="warning" /> : null}
          </View>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {weekend.name}
          </AppText>
          <AppText variant="caption" tone="secondary" numberOfLines={1}>
            {weekend.circuit.locality}, {weekend.circuit.country}
          </AppText>
          {winnerName ? (
            <AppText variant="caption" tone="accent" numberOfLines={1}>
              {t('calendar.winner', { name: winnerName })}
            </AppText>
          ) : null}
        </View>

        <View style={styles.dateCol}>
          <AppText variant="captionStrong" align="right" tabular>
            {formatDateRange(weekendStartDate(weekend), weekend.date, locale)}
          </AppText>
          <Ionicons name="chevron-forward" size={16} color={theme.colors.textMuted} />
        </View>
      </Pressable>

      {hasTimes ? (
        <Pressable
          onPress={() => setExpanded((value) => !value)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          style={styles.toggle}
        >
          <AppText variant="captionStrong" tone="secondary">
            {expanded ? t('calendar.hideSessions') : t('calendar.showSessions')}
          </AppText>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={14} color={theme.colors.textSecondary} />
        </Pressable>
      ) : null}

      {expanded ? (
        <View style={styles.sessions}>
          {weekend.sessions.map((session) => {
            const sessionStatus = getSessionStatus(session, now);
            return (
              <View key={session.type} style={styles.sessionRow}>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        sessionStatus === 'completed'
                          ? theme.colors.textMuted
                          : sessionStatus === 'in_progress'
                            ? theme.colors.success
                            : theme.colors.accent,
                    },
                  ]}
                />
                <AppText
                  variant="caption"
                  style={styles.sessionName}
                  tone={sessionStatus === 'completed' ? 'muted' : 'primary'}
                >
                  {t(`session.${session.type}`)}
                </AppText>
                <AppText variant="caption" tone="secondary" tabular>
                  {session.startsAt ? formatDateTime(session.startsAt, dateCtx) : t('common.tbc')}
                </AppText>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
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
  cardNext: {
    borderColor: t.colors.accent,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    padding: t.spacing.md,
  },
  pressed: {
    backgroundColor: t.colors.surfacePressed,
  },
  round: {
    width: 48,
    height: 56,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundDone: {
    opacity: 0.7,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: t.spacing.xs,
    marginBottom: 2,
  },
  dateCol: {
    alignItems: 'flex-end',
    gap: t.spacing.xs,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.xs,
    paddingVertical: t.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
  sessions: {
    paddingHorizontal: t.spacing.lg,
    paddingBottom: t.spacing.md,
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
}));
