import { parseEnabledFlags } from '../featureFlags';

jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { extra: {} } } }));

describe('parseEnabledFlags', () => {
  it('enables known flags outside production', () => {
    const flags = parseEnabledFlags({ appVariant: 'local', enabledFeatureFlags: ['community', 'games'] });
    expect([...flags].sort()).toEqual(['community', 'games']);
  });

  it('ignores unknown values', () => {
    const flags = parseEnabledFlags({ appVariant: 'development', enabledFeatureFlags: ['community', 'nope', 42] });
    expect([...flags]).toEqual(['community']);
  });

  it('never enables anything in production', () => {
    const flags = parseEnabledFlags({ appVariant: 'production', enabledFeatureFlags: ['community'] });
    expect(flags.size).toBe(0);
  });

  it('treats a missing config as all flags off', () => {
    expect(parseEnabledFlags(undefined).size).toBe(0);
    expect(parseEnabledFlags({ appVariant: 'local' }).size).toBe(0);
  });
});
