import { View } from 'react-native';

import { getTeamColor } from '@/constants/teamColors';
import { useTheme } from '@/theme';
import type { Driver } from '@/types/domain';
import { driverInitials, withAlpha } from '@/utils/format';
import { AppText } from './AppText';

export interface DriverAvatarProps {
  driver: Pick<Driver, 'givenName' | 'familyName' | 'permanentNumber'>;
  constructorId?: string | null;
  size?: number;
  /** Shows the racing number in a small badge. */
  showNumber?: boolean;
}

/**
 * Paddock's original driver avatar: initials on a tint of the team colour.
 * Used instead of official photos, which are copyrighted.
 */
export function DriverAvatar({ driver, constructorId, size = 40, showNumber = false }: DriverAvatarProps) {
  const theme = useTheme();
  const color = getTeamColor(constructorId);
  const badgeSize = Math.round(size * 0.42);

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: withAlpha(color, 0.18),
          borderWidth: 2,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppText
          variant={size >= 64 ? 'title' : 'captionStrong'}
          style={size >= 96 ? { fontSize: 34, lineHeight: 40 } : undefined}
        >
          {driverInitials(driver)}
        </AppText>
      </View>
      {showNumber && driver.permanentNumber ? (
        <View
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            minWidth: badgeSize,
            height: badgeSize,
            paddingHorizontal: 3,
            borderRadius: badgeSize / 2,
            backgroundColor: theme.colors.accent,
            borderWidth: 2,
            borderColor: theme.colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText variant="micro" tone="onAccent" style={{ letterSpacing: 0 }} tabular>
            {driver.permanentNumber}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
