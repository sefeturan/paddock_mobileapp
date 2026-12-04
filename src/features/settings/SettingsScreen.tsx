import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { Pressable, View } from 'react-native';

import { AppText, Badge, Card, QueryBoundary, Screen, SectionHeader, SegmentedControl } from '@/components';
import { getDatabase } from '@/database/connection';
import { diagnosticsRepository } from '@/database/repositories/diagnosticsRepository';
import { syncLogRepository } from '@/database/repositories/syncLogRepository';
import { deviceTimeZone, useDateContext, useT } from '@/i18n';
import {
  useSettingsStore,
  type LanguagePreference,
  type ThemePreference,
  type TimeZonePreference,
} from '@/stores/settingsStore';
import { makeStyles } from '@/theme';
import { formatTimestamp } from '@/utils/date';

const settingsKeys = {
  diagnostics: ['db', 'diagnostics'] as const,
  syncSummary: ['db', 'syncSummary'] as const,
  recentRequests: ['db', 'recentRequests'] as const,
};

export function SettingsScreen() {
  const styles = useStyles();
  const { t } = useT();
  const dateCtx = useDateContext();
  const queryClient = useQueryClient();

  const theme = useSettingsStore((state) => state.theme);
  const language = useSettingsStore((state) => state.language);
  const timeZone = useSettingsStore((state) => state.timeZone);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const setTimeZone = useSettingsStore((state) => state.setTimeZone);

  // Local database reads go through TanStack Query too, so they share loading/error handling.
  const diagnostics = useQuery({
    queryKey: settingsKeys.diagnostics,
    queryFn: () => diagnosticsRepository.read(getDatabase()),
    staleTime: 0,
  });
  const summary = useQuery({
    queryKey: settingsKeys.syncSummary,
    queryFn: () => syncLogRepository.summary(getDatabase()),
    staleTime: 0,
  });
  const recent = useQuery({
    queryKey: settingsKeys.recentRequests,
    queryFn: () => syncLogRepository.recent(getDatabase(), 6),
    staleTime: 0,
  });

  const clearLog = useMutation({
    mutationFn: () => syncLogRepository.clear(getDatabase()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['db'] }),
  });

  const refreshAll = useMutation({
    mutationFn: () => queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'db' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['db'] }),
  });

  const deviceZone = deviceTimeZone() ?? 'local';

  return (
    <Screen>
      <SectionHeader title={t('settings.appearance')} />
      <SegmentedControl<ThemePreference>
        value={theme}
        onChange={setTheme}
        options={[
          { value: 'system', label: t('settings.themeSystem') },
          { value: 'dark', label: t('settings.themeDark') },
          { value: 'light', label: t('settings.themeLight') },
        ]}
      />

      <SectionHeader title={t('settings.language')} />
      <SegmentedControl<LanguagePreference>
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'system', label: t('settings.languageSystem') },
          { value: 'en', label: 'English' },
          { value: 'tr', label: 'Türkçe' },
        ]}
      />

      <SectionHeader title={t('settings.timeZone')} caption={t('settings.timeZoneHint', { zone: dateCtx.zoneLabel })} />
      <SegmentedControl<TimeZonePreference>
        value={timeZone}
        onChange={setTimeZone}
        options={[
          { value: 'device', label: `${t('settings.timeZoneDevice')} (${deviceZone})` },
          { value: 'UTC', label: t('settings.timeZoneUtc') },
        ]}
      />

      <SectionHeader title={t('settings.data')} />
      <Card flush>
        <QueryBoundary query={diagnostics} compact>
          {(data) => (
            <>
              <InfoRow
                label={t('settings.schemaVersion')}
                value={t('settings.schemaValue', { version: data.schemaVersion })}
              />
              <InfoRow
                label={t('settings.foreignKeys')}
                value={data.foreignKeysEnabled ? t('settings.enabled') : t('settings.disabled')}
              />
              <InfoRow
                label={t('settings.tables')}
                value={t('settings.tablesValue', { tables: data.tables.length, rows: data.totalRows })}
              />
            </>
          )}
        </QueryBoundary>
        <QueryBoundary query={summary} compact>
          {(data) => (
            <>
              <InfoRow
                label={t('settings.requests')}
                value={t('settings.requestsValue', { total: data.total, errors: data.errors })}
              />
              <InfoRow
                label={t('settings.lastSuccess')}
                value={data.lastSuccessAt ? formatTimestamp(data.lastSuccessAt, dateCtx) : t('settings.never')}
              />
            </>
          )}
        </QueryBoundary>
      </Card>

      <SectionHeader title={t('settings.recentRequests')} />
      <Card flush>
        <QueryBoundary
          query={recent}
          compact
          isEmpty={(rows) => rows.length === 0}
          emptyTitle={t('settings.noRequests')}
          emptyIcon="time-outline"
        >
          {(rows) => (
            <>
              {rows.map((row, index) => (
                <View key={row.id} style={[styles.logRow, index > 0 ? styles.divider : null]}>
                  <Badge
                    label={row.status === 'success' ? String(row.httpStatus ?? 'OK') : 'ERR'}
                    tone={row.status === 'success' ? 'success' : 'danger'}
                  />
                  <View style={styles.logText}>
                    <AppText variant="captionStrong" numberOfLines={1}>
                      {row.resource}
                    </AppText>
                    <AppText variant="caption" tone="muted" numberOfLines={1}>
                      {formatTimestamp(row.fetchedAt, dateCtx)}
                      {row.message ? ` · ${row.message}` : ''}
                    </AppText>
                  </View>
                </View>
              ))}
            </>
          )}
        </QueryBoundary>
      </Card>

      <View style={styles.actions}>
        <ActionButton
          label={t('settings.clearCache')}
          onPress={() => refreshAll.mutate()}
          busy={refreshAll.isPending}
        />
        <ActionButton label={t('settings.clearLog')} onPress={() => clearLog.mutate()} busy={clearLog.isPending} />
      </View>

      <SectionHeader title={t('settings.about')} />
      <Card flush>
        <InfoRow label={t('settings.version')} value={Constants.expoConfig?.version ?? '0.2.0'} />
        <InfoRow label={t('settings.phase')} value={t('settings.phaseValue')} />
      </Card>
      <AppText variant="caption" tone="muted">
        {t('explore.attribution')}
      </AppText>
      <AppText variant="caption" tone="muted">
        {t('explore.disclaimer')}
      </AppText>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.infoRow}>
      <AppText variant="body" tone="secondary">
        {label}
      </AppText>
      <AppText variant="bodyStrong" style={styles.infoValue} align="right" numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

function ActionButton({ label, onPress, busy }: { label: string; onPress: () => void; busy: boolean }) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityState={{ busy }}
      style={({ pressed }) => [styles.action, pressed || busy ? styles.actionPressed : null]}
    >
      <AppText variant="captionStrong" tone="accent" align="center">
        {label}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.divider,
  },
  infoValue: {
    flexShrink: 1,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.sm + 2,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
  logText: {
    flex: 1,
    gap: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: t.spacing.sm,
  },
  action: {
    flex: 1,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.md,
    borderWidth: 1,
    borderColor: t.colors.accent,
    backgroundColor: t.colors.accentSoft,
  },
  actionPressed: {
    opacity: 0.6,
  },
}));
