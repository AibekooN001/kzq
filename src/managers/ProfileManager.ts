import { promises as fs } from 'fs';
import { join } from 'path';
import { Profile } from '../types/index.js';
import { generateOfflineUUID } from '../utils/index.js';

export class ProfileManager {
  private profilesPath: string;

  constructor(cacheDir: string) {
    this.profilesPath = join(cacheDir, 'profiles.json');
  }

  async loadProfiles(): Promise<Profile[]> {
    try {
      if (await this.fileExists(this.profilesPath)) {
        const content = await fs.readFile(this.profilesPath, 'utf-8');
        const profiles = JSON.parse(content);
        return profiles.map((p: any) => ({
          ...p,
          created: new Date(p.created),
          lastUsed: p.lastUsed ? new Date(p.lastUsed) : undefined
        }));
      }
    } catch (error) {
      console.error('Failed to load profiles:', error);
    }

    return [];
  }

  async saveProfiles(profiles: Profile[]): Promise<void> {
    try {
      await this.ensureDirectoryExists(this.profilesPath);
      const content = JSON.stringify(profiles, null, 2);
      await fs.writeFile(this.profilesPath, content, 'utf-8');
    } catch (error) {
      console.error('Failed to save profiles:', error);
      throw error;
    }
  }

  async createProfile(name: string, version: string, gameDir?: string): Promise<Profile> {
    const profiles = await this.loadProfiles();
    
    const profile: Profile = {
      id: generateOfflineUUID(name),
      name,
      version,
      gameDir: gameDir || join(process.cwd(), 'minecraft', name),
      created: new Date()
    };

    profiles.push(profile);
    await this.saveProfiles(profiles);
    
    return profile;
  }

  async updateProfile(profileId: string, updates: Partial<Profile>): Promise<Profile | null> {
    const profiles = await this.loadProfiles();
    const index = profiles.findIndex(p => p.id === profileId);
    
    if (index === -1) {
      return null;
    }

    profiles[index] = { ...profiles[index], ...updates };
    await this.saveProfiles(profiles);
    
    return profiles[index];
  }

  async deleteProfile(profileId: string): Promise<boolean> {
    const profiles = await this.loadProfiles();
    const index = profiles.findIndex(p => p.id === profileId);
    
    if (index === -1) {
      return false;
    }

    profiles.splice(index, 1);
    await this.saveProfiles(profiles);
    
    return true;
  }

  async getProfile(profileId: string): Promise<Profile | null> {
    const profiles = await this.loadProfiles();
    return profiles.find(p => p.id === profileId) || null;
  }

  async getProfileByName(name: string): Promise<Profile | null> {
    const profiles = await this.loadProfiles();
    return profiles.find(p => p.name === name) || null;
  }

  async setLastUsed(profileId: string): Promise<void> {
    await this.updateProfile(profileId, { lastUsed: new Date() });
  }

  async getRecentProfiles(limit: number = 5): Promise<Profile[]> {
    const profiles = await this.loadProfiles();
    return profiles
      .filter(p => p.lastUsed)
      .sort((a, b) => (b.lastUsed?.getTime() || 0) - (a.lastUsed?.getTime() || 0))
      .slice(0, limit);
  }

  private async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  private async ensureDirectoryExists(filePath: string): Promise<void> {
    const dir = filePath.substring(0, filePath.lastIndexOf('/'));
    await fs.mkdir(dir, { recursive: true });
  }
}