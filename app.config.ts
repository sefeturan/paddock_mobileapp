import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Kept in this file (not imported from src/) so Expo can evaluate the config without transpiling other
 * TypeScript files. tests/appConfig.test.ts fails if this list drifts from src/config/featureFlagNames.ts.
 */
export const CONFIG_FEATURE_FLAGS = [
  'accounts',
  'community',
  'communityImages',
  'predictions',
  'games',
  'progression',
] as const;
type FeatureFlag = (typeof CONFIG_FEATURE_FLAGS)[number];
const isFeatureFlag = (value: string): value is FeatureFlag =>
  (CONFIG_FEATURE_FLAGS as readonly string[]).includes(value);

/**
 * Paddock build variants, chosen with the APP_VARIANT environment variable.
 *
 * | Variant     | Bundle ID                         | Used for                                            |
 * | ----------- | --------------------------------- | --------------------------------------------------- |
 * | local       | com.sefeturan.paddock.local       | Free Apple Personal Team builds on your Mac (default) |
 * | development | com.sefeturan.paddock.dev         | EAS development builds, after Apple enrollment       |
 * | preview     | com.sefeturan.paddock.preview     | Internal test builds, after Apple enrollment         |
 * | production  | com.sefeturan.paddock             | App Store; locked until registered to the paid team  |
 *
 * The default is `local`, so forgetting APP_VARIANT can never use the production bundle ID.
 */
export const APP_VARIANTS = ['local', 'development', 'preview', 'production'] as const;
export type AppVariant = (typeof APP_VARIANTS)[number];

export const BASE_BUNDLE_ID = 'com.sefeturan.paddock';

const VARIANT_SETTINGS: Record<AppVariant, { name: string; bundleSuffix: string; scheme: string }> = {
  local: { name: 'Paddock Local', bundleSuffix: '.local', scheme: 'paddock-local' },
  development: { name: 'Paddock Dev', bundleSuffix: '.dev', scheme: 'paddock-dev' },
  preview: { name: 'Paddock Preview', bundleSuffix: '.preview', scheme: 'paddock-preview' },
  production: { name: 'Paddock', bundleSuffix: '', scheme: 'paddock' },
};

export function resolveAppVariant(value: string | undefined): AppVariant {
  if (value === undefined || value.trim() === '') return 'local';
  const variant = value.trim();
  if ((APP_VARIANTS as readonly string[]).includes(variant)) return variant as AppVariant;
  throw new Error(`Unknown APP_VARIANT "${value}". Use one of: ${APP_VARIANTS.join(', ')}.`);
}

export function bundleIdentifierFor(variant: AppVariant): string {
  return BASE_BUNDLE_ID + VARIANT_SETTINGS[variant].bundleSuffix;
}

/**
 * Feature flags switched on with EXPO_PUBLIC_FEATURE_FLAGS (comma-separated).
 * Production builds ignore the variable: every unfinished feature stays off in the App Store build.
 */
export function parseFeatureFlags(raw: string | undefined, variant: AppVariant): FeatureFlag[] {
  if (variant === 'production' || !raw) return [];
  const names = raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
  const unknown = names.filter((name) => !isFeatureFlag(name));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown feature flag(s) in EXPO_PUBLIC_FEATURE_FLAGS: ${unknown.join(', ')}. Known: ${CONFIG_FEATURE_FLAGS.join(', ')}.`,
    );
  }
  return [...new Set(names as FeatureFlag[])];
}

/**
 * The production bundle ID must not be used (and so registered by Xcode to a free Personal Team) before it has
 * been registered to the paid Apple Developer team. Production builds must opt in explicitly.
 */
export function assertProductionAllowed(variant: AppVariant, allow: string | undefined): void {
  if (variant === 'production' && allow !== 'true') {
    throw new Error(
      `APP_VARIANT=production uses the reserved bundle ID ${BASE_BUNDLE_ID}. ` +
        'Set PADDOCK_ALLOW_PRODUCTION=true only after that ID is registered to the paid Apple Developer team.',
    );
  }
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = resolveAppVariant(process.env.APP_VARIANT);
  assertProductionAllowed(variant, process.env.PADDOCK_ALLOW_PRODUCTION);
  const settings = VARIANT_SETTINGS[variant];
  const bundleIdentifier = bundleIdentifierFor(variant);

  return {
    ...config,
    name: settings.name,
    slug: 'paddock',
    scheme: settings.scheme,
    version: '0.3.0',
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    backgroundColor: '#0B0B0D',
    icon: './assets/images/icon.png',
    ios: {
      supportsTablet: false,
      bundleIdentifier,
    },
    android: {
      package: bundleIdentifier,
    },
    plugins: ['expo-router', 'expo-sqlite'],
    extra: {
      appVariant: variant,
      enabledFeatureFlags: parseFeatureFlags(process.env.EXPO_PUBLIC_FEATURE_FLAGS, variant),
    },
  };
};
