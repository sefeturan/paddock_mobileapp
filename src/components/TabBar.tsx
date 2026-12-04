import { Ionicons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles, useTheme } from '@/theme';
import { AppText } from './AppText';

/** Props React Navigation passes to a custom tab bar, derived from Expo Router's Tabs. */
export type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<string, { active: IconName; inactive: IconName }> = {
  index: { active: 'home', inactive: 'home-outline' },
  calendar: { active: 'calendar', inactive: 'calendar-outline' },
  standings: { active: 'trophy', inactive: 'trophy-outline' },
  drivers: { active: 'people', inactive: 'people-outline' },
  history: { active: 'time', inactive: 'time-outline' },
  explore: { active: 'compass', inactive: 'compass-outline' },
};

/**
 * Custom tab bar: iOS's native tab bar shows at most five tabs on iPhone and
 * moves the rest into "More". Paddock needs six, so it draws its own bar.
 */
export function TabBar({ state, descriptors, navigation }: TabBarProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, theme.spacing.sm) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const descriptor = descriptors[route.key];
        const label = descriptor?.options.title ?? route.name;
        const icons = ICONS[route.name] ?? { active: 'ellipse', inactive: 'ellipse-outline' };
        const color = focused ? theme.colors.accent : theme.colors.textMuted;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({ type: 'tabLongPress', target: route.key });
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <View style={[styles.indicator, focused ? styles.indicatorActive : null]} />
            <Ionicons name={focused ? icons.active : icons.inactive} size={22} color={color} />
            <AppText variant="micro" color={color} numberOfLines={1} style={styles.label}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    backgroundColor: t.colors.tabBar,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    paddingTop: t.spacing.xs,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingTop: t.spacing.xs,
  },
  indicator: {
    position: 'absolute',
    top: -t.spacing.xs - 1,
    width: 28,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: t.colors.accent,
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.2,
    textTransform: 'none',
  },
}));
