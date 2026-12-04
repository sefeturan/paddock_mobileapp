/**
 * @jest-environment node
 */
import type { ConfigContext } from 'expo/config';

import { FEATURE_FLAGS } from '../src/config/featureFlagNames';
import appConfig, {
  CONFIG_FEATURE_FLAGS,
  assertProductionAllowed,
  bundleIdentifierFor,
  parseFeatureFlags,
  resolveAppVariant,
} from '../app.config';

const ENV_KEYS = ['APP_VARIANT', 'PADDOCK_ALLOW_PRODUCTION', 'EXPO_PUBLIC_FEATURE_FLAGS'] as const;
const saved: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

const resolve = () => appConfig({ config: {} } as ConfigContext);

describe('app variants', () => {
  it('defaults to local, never to production', () => {
    expect(resolveAppVariant(undefined)).toBe('local');
    expect(resolveAppVariant('')).toBe('local');
    expect(resolve().ios?.bundleIdentifier).toBe('com.sefeturan.paddock.local');
  });

  it('uses the .local bundle ID and name for APP_VARIANT=local', () => {
    process.env.APP_VARIANT = 'local';
    const config = resolve();
    expect(config.ios?.bundleIdentifier).toBe('com.sefeturan.paddock.local');
    expect(config.name).toBe('Paddock Local');
    expect(config.scheme).toBe('paddock-local');
    expect(config.extra?.appVariant).toBe('local');
  });

  it('maps each variant to its own bundle ID', () => {
    expect(bundleIdentifierFor('development')).toBe('com.sefeturan.paddock.dev');
    expect(bundleIdentifierFor('preview')).toBe('com.sefeturan.paddock.preview');
    expect(bundleIdentifierFor('production')).toBe('com.sefeturan.paddock');
  });

  it('rejects an unknown variant', () => {
    expect(() => resolveAppVariant('staging')).toThrow(/Unknown APP_VARIANT/);
  });
});

describe('production guard', () => {
  it('refuses the production bundle ID unless explicitly allowed', () => {
    process.env.APP_VARIANT = 'production';
    expect(() => resolve()).toThrow(/reserved bundle ID/);
    expect(() => assertProductionAllowed('production', 'yes')).toThrow();
  });

  it('allows production only with PADDOCK_ALLOW_PRODUCTION=true', () => {
    process.env.APP_VARIANT = 'production';
    process.env.PADDOCK_ALLOW_PRODUCTION = 'true';
    expect(resolve().ios?.bundleIdentifier).toBe('com.sefeturan.paddock');
  });
});

describe('feature flags from the environment', () => {
  it('uses the same flag list as the app', () => {
    expect([...CONFIG_FEATURE_FLAGS]).toEqual([...FEATURE_FLAGS]);
  });

  it('parses a comma-separated list outside production', () => {
    expect(parseFeatureFlags(' community, games ,community', 'local')).toEqual(['community', 'games']);
  });

  it('ignores the variable in production', () => {
    expect(parseFeatureFlags('community', 'production')).toEqual([]);
  });

  it('fails fast on a misspelt flag', () => {
    expect(() => parseFeatureFlags('comunity', 'local')).toThrow(/Unknown feature flag/);
  });

  it('passes the resolved flags to the app', () => {
    process.env.EXPO_PUBLIC_FEATURE_FLAGS = 'predictions';
    expect(resolve().extra?.enabledFeatureFlags).toEqual(['predictions']);
  });
});
