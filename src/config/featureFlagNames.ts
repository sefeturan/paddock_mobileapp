/**
 * The single list of feature flags. Imported by app.config.ts (build time) and featureFlags.ts (run time),
 * so this file must stay free of React Native imports.
 */
export const FEATURE_FLAGS = [
  'accounts',
  'community',
  'communityImages',
  'predictions',
  'games',
  'progression',
] as const;

export type FeatureFlag = (typeof FEATURE_FLAGS)[number];

export function isFeatureFlag(value: unknown): value is FeatureFlag {
  return typeof value === 'string' && (FEATURE_FLAGS as readonly string[]).includes(value);
}
