import { promises as fs } from 'fs';
import { join } from 'path';
import { CacheConfig } from '../types/index.js';

export class CacheManager {
  public config: CacheConfig;

  constructor(config: CacheConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    await this.ensureDirectory(this.config.rootDir);
    await this.ensureDirectory(this.config.versionsDir);
    await this.ensureDirectory(this.config.librariesDir);
    await this.ensureDirectory(this.config.assetsDir);
    await this.ensureDirectory(join(this.config.assetsDir, 'indexes'));
    await this.ensureDirectory(join(this.config.assetsDir, 'objects'));
    await this.ensureDirectory(this.config.jvmDir);
    await this.ensureDirectory(this.config.tempDir);
  }

  async getCacheSize(): Promise<number> {
    let totalSize = 0;

    const directories = [
      this.config.versionsDir,
      this.config.librariesDir,
      this.config.assetsDir,
      this.config.jvmDir
    ];

    for (const dir of directories) {
      totalSize += await this.getDirectorySize(dir);
    }

    return totalSize;
  }

  async clearCache(): Promise<void> {
    const directories = [
      this.config.versionsDir,
      this.config.librariesDir,
      this.config.assetsDir,
      this.config.jvmDir,
      this.config.tempDir
    ];

    for (const dir of directories) {
      await this.removeDirectory(dir);
      await this.ensureDirectory(dir);
    }
  }

  async clearVersionCache(versionId: string): Promise<void> {
    const versionDir = join(this.config.versionsDir, versionId);
    await this.removeDirectory(versionDir);
  }

  async clearAssetCache(): Promise<void> {
    const assetsObjectsDir = join(this.config.assetsDir, 'objects');
    await this.removeDirectory(assetsObjectsDir);
    await this.ensureDirectory(assetsObjectsDir);
  }

  async clearLibraryCache(): Promise<void> {
    await this.removeDirectory(this.config.librariesDir);
    await this.ensureDirectory(this.config.librariesDir);
  }

  async getCacheInfo(): Promise<{
    totalSize: number;
    versionsSize: number;
    librariesSize: number;
    assetsSize: number;
    jvmSize: number;
  }> {
    const [totalSize, versionsSize, librariesSize, assetsSize, jvmSize] = await Promise.all([
      this.getCacheSize(),
      this.getDirectorySize(this.config.versionsDir),
      this.getDirectorySize(this.config.librariesDir),
      this.getDirectorySize(this.config.assetsDir),
      this.getDirectorySize(this.config.jvmDir)
    ]);

    return {
      totalSize,
      versionsSize,
      librariesSize,
      assetsSize,
      jvmSize
    };
  }

  async cleanupTempFiles(): Promise<void> {
    try {
      const files = await fs.readdir(this.config.tempDir);
      const now = Date.now();

      for (const file of files) {
        const filePath = join(this.config.tempDir, file);
        const stats = await fs.stat(filePath);

        // Remove temp files older than 1 hour
        if (now - stats.mtime.getTime() > 60 * 60 * 1000) {
          if (stats.isDirectory()) {
            await this.removeDirectory(filePath);
          } else {
            await fs.unlink(filePath);
          }
        }
      }
    } catch (error) {
      console.error('Failed to cleanup temp files:', error);
    }
  }

  async validateCache(): Promise<{
    validFiles: number;
    invalidFiles: number;
    totalFiles: number;
  }> {
    let validFiles = 0;
    let invalidFiles = 0;
    let totalFiles = 0;

    // Validate version files
    const versionDirs = await this.safeReaddir(this.config.versionsDir);
    for (const versionDir of versionDirs) {
      const versionPath = join(this.config.versionsDir, versionDir);
      const files = await this.safeReaddir(versionPath);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          totalFiles++;
          try {
            await fs.access(join(versionPath, file));
            validFiles++;
          } catch {
            invalidFiles++;
          }
        }
      }
    }

    // Validate library files
    const libraryFiles = await this.getAllFiles(this.config.librariesDir);
    for (const file of libraryFiles) {
      if (file.endsWith('.jar')) {
        totalFiles++;
        try {
          await fs.access(file);
          validFiles++;
        } catch {
          invalidFiles++;
        }
      }
    }

    return { validFiles, invalidFiles, totalFiles };
  }

  private async ensureDirectory(dir: string): Promise<void> {
    await fs.mkdir(dir, { recursive: true });
  }

  private async removeDirectory(dir: string): Promise<void> {
    try {
      await fs.rm(dir, { recursive: true, force: true });
    } catch (error) {
      // Directory might not exist, ignore
    }
  }

  private async getDirectorySize(dir: string): Promise<number> {
    try {
      let totalSize = 0;
      const files = await this.getAllFiles(dir);
      
      for (const file of files) {
        const stats = await fs.stat(file);
        totalSize += stats.size;
      }
      
      return totalSize;
    } catch (error) {
      return 0;
    }
  }

  private async getAllFiles(dir: string): Promise<string[]> {
    const files: string[] = [];
    
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        
        if (entry.isDirectory()) {
          const subFiles = await this.getAllFiles(fullPath);
          files.push(...subFiles);
        } else {
          files.push(fullPath);
        }
      }
    } catch (error) {
      // Directory might not exist, ignore
    }
    
    return files;
  }

  private async safeReaddir(dir: string): Promise<string[]> {
    try {
      return await fs.readdir(dir);
    } catch {
      return [];
    }
  }
}