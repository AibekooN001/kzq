import path from 'path';
import fs from 'fs';
import { Profile, SkinMetadata } from '../models/Profile';
import { ProfileStore } from '../storage/ProfileStore';

export interface SkinUploadResult {
  success: boolean;
  skinPath?: string;
  previewPath?: string;
  error?: string;
}

export class SkinManager {
  private profileStore: ProfileStore;
  private skinsBaseDir: string;

  constructor(profileStore: ProfileStore) {
    this.profileStore = profileStore;
    this.skinsBaseDir = path.join(profileStore.getProfilesDirectory(), '.skins');

    if (!fs.existsSync(this.skinsBaseDir)) {
      fs.mkdirSync(this.skinsBaseDir, { recursive: true });
    }
  }

  async uploadSkin(profileId: string, skinFilePath: string): Promise<SkinUploadResult> {
    try {
      const profile = this.profileStore.getProfile(profileId);
      if (!profile) {
        return { success: false, error: 'Profile not found' };
      }

      if (!fs.existsSync(skinFilePath)) {
        return { success: false, error: 'Skin file not found' };
      }

      const fileName = `${profileId}.png`;
      const destinationPath = path.join(this.skinsBaseDir, fileName);

      fs.copyFileSync(skinFilePath, destinationPath);

      const previewPath = await this.generatePreview(destinationPath, profileId);

      const skinMetadata: SkinMetadata = {
        path: destinationPath,
        fileName: fileName,
        lastUpdated: Date.now(),
      };

      profile.skin = skinMetadata;
      this.profileStore.updateProfile(profileId, { skin: skinMetadata });

      return {
        success: true,
        skinPath: destinationPath,
        previewPath: previewPath,
      };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  getSkinPath(profileId: string): string | null {
    const profile = this.profileStore.getProfile(profileId);
    if (!profile || !profile.skin) return null;
    return profile.skin.path || null;
  }

  getPreviewPath(profileId: string): string | null {
    const previewPath = path.join(this.skinsBaseDir, `${profileId}-preview.png`);
    return fs.existsSync(previewPath) ? previewPath : null;
  }

  deleteSkin(profileId: string): boolean {
    try {
      const profile = this.profileStore.getProfile(profileId);
      if (!profile || !profile.skin) return false;

      const skinPath = profile.skin.path;
      if (skinPath && fs.existsSync(skinPath)) {
        fs.unlinkSync(skinPath);
      }

      const previewPath = this.getPreviewPath(profileId);
      if (previewPath && fs.existsSync(previewPath)) {
        fs.unlinkSync(previewPath);
      }

      profile.skin = undefined;
      this.profileStore.updateProfile(profileId, { skin: undefined });

      return true;
    } catch (error) {
      console.error('Error deleting skin:', error);
      return false;
    }
  }

  private async generatePreview(skinPath: string, profileId: string): Promise<string> {
    const previewPath = path.join(this.skinsBaseDir, `${profileId}-preview.png`);

    if (!fs.existsSync(skinPath)) {
      throw new Error('Skin file not found');
    }

    try {
      const sharp = require('sharp');

      await sharp(skinPath)
        .resize(128, 128, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0.5 },
        })
        .toFile(previewPath);

      return previewPath;
    } catch (error) {
      console.warn('Preview generation failed, using original:', error);
      return skinPath;
    }
  }

  validateSkinFile(filePath: string): { valid: boolean; error?: string } {
    if (!filePath || !fs.existsSync(filePath)) {
      return { valid: false, error: 'File does not exist' };
    }

    const ext = path.extname(filePath).toLowerCase();
    if (ext !== '.png') {
      return { valid: false, error: 'Only PNG files are supported' };
    }

    const stats = fs.statSync(filePath);
    const maxSize = 10 * 1024 * 1024;
    if (stats.size > maxSize) {
      return { valid: false, error: 'File size exceeds 10MB limit' };
    }

    return { valid: true };
  }

  getSkinCacheSize(): number {
    let totalSize = 0;
    if (!fs.existsSync(this.skinsBaseDir)) return 0;

    const files = fs.readdirSync(this.skinsBaseDir);
    files.forEach((file) => {
      const filePath = path.join(this.skinsBaseDir, file);
      const stats = fs.statSync(filePath);
      totalSize += stats.size;
    });

    return totalSize;
  }

  clearSkinCache(): boolean {
    try {
      if (fs.existsSync(this.skinsBaseDir)) {
        fs.rmSync(this.skinsBaseDir, { recursive: true, force: true });
        fs.mkdirSync(this.skinsBaseDir, { recursive: true });
      }
      return true;
    } catch (error) {
      console.error('Error clearing skin cache:', error);
      return false;
    }
  }
}
