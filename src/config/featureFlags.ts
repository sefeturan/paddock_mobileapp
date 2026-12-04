import Constants from 'expo-constants';

import { isFeatureFlag, type FeatureFlag } from './featureFlagNames';

export { FEATURE_FLAGS, type FeatureFlag } from './featureFlagNames';

interface ConfigExtra {
  appVariant?: unknown;
  enabledFeatureFlags?: unknown;
}

/**
 * Reads the flags that app.config.ts resolved at build time. Production never enables a flag,
 * even if the build configuration were edited by mistake.
 */
export function parseEnabledFlags(extra: ConfigExtra | undefined | null): ReadonlySet<FeatureFlag> {
  if (!extra || extra.appVariant === 'production') return new Set();
  const list = Array.isArray(extra.enabledFeatureFlags) ? extra.enabledFeatureFlags : [];
  return new Set(list.filter(isFeatureFlag));
}

const enabledFlags = parseEnabledFlags(Constants.expoConfig?.extra as ConfigExtra | undefined);

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return enabledFlags.has(flag);
}

/**
 * Hook form, so screens don't change when flags become remote (Supabase) in M2.
 * Unfinished features render nothing, and no route or button leads to them, while their flag is off.
 */
export function useFeatureFlag(flag: FeatureFlag): boolean {
  return isFeatureEnabled(flag);
}

/** Build variant (local, development, preview, production), for display in Settings. */
export function appVariant(): string {
  const variant = (Constants.expoConfig?.extra as ConfigExtra | undefined)?.appVariant;
  return typeof variant === 'string' ? variant : 'unknown';
}
