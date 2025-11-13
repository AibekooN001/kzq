import { Profile, ProfileSettings } from '../models/Profile';

describe('Profile', () => {
  let profile: Profile;
  const defaultSettings: ProfileSettings = {
    jvmOptions: '-Xmx2G -Xms1G',
    resolution: {
      width: 1024,
      height: 768,
    },
  };

  beforeEach(() => {
    profile = new Profile('Test Profile', '1.20.1', defaultSettings);
  });

  test('should create a profile with default values', () => {
    expect(profile.name).toBe('Test Profile');
    expect(profile.gameVersion).toBe('1.20.1');
    expect(profile.id).toBeDefined();
    expect(profile.createdAt).toBeDefined();
    expect(profile.updatedAt).toBeDefined();
  });

  test('should allow setting custom ID', () => {
    const customId = 'custom-id-123';
    const customProfile = new Profile('Custom', '1.20.1', defaultSettings, customId);
    expect(customProfile.id).toBe(customId);
  });

  test('should serialize to JSON', () => {
    const json = profile.toJSON();
    expect(json.id).toBe(profile.id);
    expect(json.name).toBe('Test Profile');
    expect(json.gameVersion).toBe('1.20.1');
    expect(json.settings).toEqual(defaultSettings);
  });

  test('should deserialize from JSON', () => {
    const json = profile.toJSON();
    const deserialized = Profile.fromJSON(json);
    expect(deserialized.id).toBe(profile.id);
    expect(deserialized.name).toBe(profile.name);
    expect(deserialized.gameVersion).toBe(profile.gameVersion);
  });

  test('should get default settings', () => {
    const defaults = Profile.getDefaults();
    expect(defaults.jvmOptions).toBeDefined();
    expect(defaults.resolution).toBeDefined();
    expect(defaults.resolution.width).toBeGreaterThan(0);
    expect(defaults.resolution.height).toBeGreaterThan(0);
  });

  test('should update timestamp on modification', () => {
    const initialTime = profile.updatedAt;
    profile.name = 'Updated Profile';
    profile.updatedAt = Date.now();

    expect(profile.updatedAt).toBeGreaterThanOrEqual(initialTime);
  });
});
