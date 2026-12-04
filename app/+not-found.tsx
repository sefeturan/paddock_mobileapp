import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { AppText, EmptyState, Screen } from '@/components';
import { useT } from '@/i18n';

export default function NotFoundScreen() {
  const { t } = useT();
  return (
    <Screen>
      <EmptyState title={t('notFound.title')} icon="search-outline" />
      <Pressable onPress={() => router.replace('/')} accessibilityRole="button">
        <AppText variant="bodyStrong" tone="accent" align="center">
          {t('notFound.goHome')}
        </AppText>
      </Pressable>
    </Screen>
  );
}
