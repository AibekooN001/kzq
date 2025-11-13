import Store from 'electron-store';
import { Profile, ProfileSettings } from '../models/Profile';
import { MigrationManager } from './migrations';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';

interface ProfileStoreSchema {
  profiles: Record<string, any>;
  defaultProfileId?: string;
}

export class ProfileStore {
  private store: Store<ProfileStoreSchema>;
  private profilesDir: string;

  constructor() {
    const appDataPath = app?.getPath('userData') || path.join(process.cwd(), '.launcher');
    this.profilesDir = path.join(appDataPath, 'profiles');

    if (!fs.existsSync(this.profilesDir)) {
      fs.mkdirSync(this.profilesDir, { recursive: true });
    }

    this.store = new Store<ProfileStoreSchema>({
      cwd: appDataPath,
      name: 'profiles',
      defaults: {
        profiles: {},
      },
    });

    MigrationManager.runMigrations(this.store);
  }

  createProfile(profile: Profile): Profile {
    const profiles = this.store.get('profiles', {});
    profiles[profile.id] = profile.toJSON();
    this.store.set('profiles', profiles);
    return profile;
  }

  getProfile(id: string): Profile | null {
    const profiles = this.store.get('profiles', {});
    const data = profiles[id];
    return data ? Profile.fromJSON(data) : null;
  }

  getAllProfiles(): Profile[] {
    const profiles = this.store.get('profiles', {});
    return Object.values(profiles).map((data: any) => Profile.fromJSON(data));
  }

  updateProfile(id: string, updates: Partial<Profile>): Profile | null {
    const profile = this.getProfile(id);
    if (!profile) return null;

    Object.assign(profile, updates);
    profile.updatedAt = Date.now();

    const profiles = this.store.get('profiles', {});
    profiles[id] = profile.toJSON();
    this.store.set('profiles', profiles);

    return profile;
  }

  deleteProfile(id: string): boolean {
    const profiles = this.store.get('profiles', {});
    if (!(id in profiles)) return false;

    delete profiles[id];
    this.store.set('profiles', profiles);

    const defaultId = this.store.get('defaultProfileId');
    if (defaultId === id) {
      this.store.delete('defaultProfileId');
    }

    this.cleanupProfileDirectory(id);

    return true;
  }

  duplicateProfile(id: string, newName: string): Profile | null {
    const original = this.getProfile(id);
    if (!original) return null;

    const newProfile = new Profile(
      newName,
      original.gameVersion,
      JSON.parse(JSON.stringify(original.settings))
    );

    if (original.skin) {
      newProfile.skin = { ...original.skin };
    }

    return this.createProfile(newProfile);
  }

  setDefaultProfile(id: string): boolean {
    const profile = this.getProfile(id);
    if (!profile) return false;

    this.store.set('defaultProfileId', id);
    return true;
  }

  getDefaultProfile(): Profile | null {
    const id = this.store.get('defaultProfileId');
    return id ? this.getProfile(id) : null;
  }

  getProfilesDirectory(): string {
    return this.profilesDir;
  }

  private cleanupProfileDirectory(profileId: string): void {
    const profileDir = path.join(this.profilesDir, profileId);
    if (fs.existsSync(profileDir)) {
      fs.rmSync(profileDir, { recursive: true, force: true });
    }
  }

  clear(): void {
    this.store.clear();
  }
}
