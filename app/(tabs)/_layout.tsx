import { Tabs } from 'expo-router';

import { TabBar } from '@/components';
import { useT } from '@/i18n';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const { t } = useT();
  const theme = useTheme();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="calendar" options={{ title: t('tabs.calendar') }} />
      <Tabs.Screen name="standings" options={{ title: t('tabs.standings') }} />
      <Tabs.Screen name="drivers" options={{ title: t('tabs.drivers') }} />
      <Tabs.Screen name="history" options={{ title: t('tabs.history') }} />
      <Tabs.Screen name="explore" options={{ title: t('tabs.explore') }} />
    </Tabs>
  );
}
