import { EventEmitter } from 'events';
import { 
  DownloadProgress, 
  DownloadError, 
  DownloadManagerConfig, 
  VersionManifest, 
  VersionInfo,
  AssetIndex,
  Asset
} from '../types/index.js';
import { 
  downloadWithProgress, 
  fileExists, 
  getFileSize, 
  ensureDirectoryExists,
  getAssetPath,
  getLibraryPath
} from '../utils/index.js';
import { promises as fs } from 'fs';
import { join } from 'path';

export class DownloadManager extends EventEmitter {
  private config: DownloadManagerConfig;
  private activeDownloads = new Map<string, AbortController>();
  private downloadQueue: Array<() => Promise<void>> = [];
  private isProcessing = false;

  constructor(config: DownloadManagerConfig) {
    super();
    this.config = config;
  }

  async downloadVersionManifest(): Promise<VersionManifest> {
    const manifestPath = join(this.config.cacheConfig.rootDir, 'version_manifest.json');
    
    if (await fileExists(manifestPath)) {
      try {
        const content = await fs.readFile(manifestPath, 'utf-8');
        const manifest = JSON.parse(content);
        return manifest;
      } catch (error) {
        // If file is corrupted, redownload
      }
    }

    await this.withProgress(
      'version',
      'Version Manifest',
      downloadWithProgress(
        'https://piston-meta.mojang.com/mc/game/version_manifest.json',
        manifestPath,
        undefined,
        (downloaded, total) => {
          this.emitProgress('version', 'Version Manifest', downloaded, total);
        }
      )
    );

    const content = await fs.readFile(manifestPath, 'utf-8');
    return JSON.parse(content);
  }

  async downloadVersionInfo(versionId: string, versionUrl: string): Promise<VersionInfo> {
    const versionPath = join(this.config.cacheConfig.versionsDir, `${versionId}/${versionId}.json`);
    
    if (await fileExists(versionPath)) {
      try {
        const content = await fs.readFile(versionPath, 'utf-8');
        return JSON.parse(content);
      } catch (error) {
        // If file is corrupted, redownload
      }
    }

    await this.withProgress(
      'version',
      `Version Info: ${versionId}`,
      downloadWithProgress(
        versionUrl,
        versionPath,
        undefined,
        (downloaded, total) => {
          this.emitProgress('version', `Version Info: ${versionId}`, downloaded, total);
        }
      )
    );

    const content = await fs.readFile(versionPath, 'utf-8');
    return JSON.parse(content);
  }

  async downloadClientJar(versionInfo: VersionInfo): Promise<void> {
    const clientDownload = versionInfo.downloads.client;
    const clientPath = join(this.config.cacheConfig.versionsDir, `${versionInfo.id}/client.jar`);

    if (await fileExists(clientPath)) {
      const existingSize = await getFileSize(clientPath);
      if (existingSize === clientDownload.size) {
        try {
          // Verify checksum to ensure file is valid
          await this.withProgress(
            'client',
            `Client: ${versionInfo.id}`,
            this.downloadAndVerify(clientDownload.url, clientPath, clientDownload.sha1)
          );
          return;
        } catch (error) {
          // Checksum failed, redownload
        }
      }
    }

    await this.withProgress(
      'client',
      `Client: ${versionInfo.id}`,
      this.downloadAndVerify(
        clientDownload.url,
        clientPath,
        clientDownload.sha1,
        (downloaded, total) => {
          this.emitProgress('client', `Client: ${versionInfo.id}`, downloaded, total);
        }
      )
    );
  }

  async downloadLibraries(versionInfo: VersionInfo): Promise<void> {
    const platform = this.getPlatformKey();
    
    for (const library of versionInfo.libraries) {
      if (!this.isLibraryRequired(library, platform)) {
        continue;
      }

      const artifact = library.downloads.artifact;
      const libraryPath = join(this.config.cacheConfig.librariesDir, artifact.path);

      if (await fileExists(libraryPath)) {
        const existingSize = await getFileSize(libraryPath);
        if (existingSize === artifact.size) {
          try {
            // Verify checksum
            const { calculateSHA1 } = await import('../utils/index.js');
            const actualSHA1 = await calculateSHA1(libraryPath);
            if (actualSHA1 === artifact.sha1) {
              continue;
            }
          } catch (error) {
            // Checksum failed, redownload
          }
        }
      }

      const downloadTask = () => this.withProgress(
        'library',
        library.name,
        this.downloadAndVerify(
          artifact.url,
          libraryPath,
          artifact.sha1,
          (downloaded, total) => {
            this.emitProgress('library', library.name, downloaded, total);
          }
        )
      );

      this.enqueueDownload(downloadTask);
    }

    await this.processQueue();
  }

  async downloadAssets(versionInfo: VersionInfo): Promise<void> {
    if (!versionInfo.assetIndex) {
      return;
    }

    const assetIndex = versionInfo.assetIndex;
    const assetIndexPath = join(this.config.cacheConfig.assetsDir, `indexes/${assetIndex.id}.json`);

    // Download asset index
    if (!(await fileExists(assetIndexPath))) {
      await this.withProgress(
        'asset',
        `Asset Index: ${assetIndex.id}`,
        downloadWithProgress(
          assetIndex.url,
          assetIndexPath,
          assetIndex.sha1,
          (downloaded, total) => {
            this.emitProgress('asset', `Asset Index: ${assetIndex.id}`, downloaded, total);
          }
        )
      );
    }

    // Parse asset index
    const indexContent = await fs.readFile(assetIndexPath, 'utf-8');
    const assetIndexData: AssetIndex = JSON.parse(indexContent);

    // Download assets
    let assetCount = 0;
    const totalAssets = Object.keys(assetIndexData.objects).length;

    for (const [key, asset] of Object.entries(assetIndexData.objects)) {
      const assetPath = getAssetPath(asset.hash);
      const assetFilePath = join(this.config.cacheConfig.assetsDir, `objects/${assetPath}`);

      if (await fileExists(assetFilePath)) {
        const existingSize = await getFileSize(assetFilePath);
        if (existingSize === asset.size) {
          continue;
        }
      }

      const assetUrl = `https://resources.download.minecraft.net/${assetPath}`;
      
      const downloadTask = () => this.withProgress(
        'asset',
        key,
        downloadWithProgress(
          assetUrl,
          assetFilePath,
          asset.hash,
          (downloaded, total) => {
            this.emitProgress('asset', key, downloaded, total);
          }
        )
      );

      this.enqueueDownload(downloadTask);
      assetCount++;
    }

    if (assetCount > 0) {
      await this.processQueue();
    }
  }

  private async downloadAndVerify(
    url: string,
    filePath: string,
    expectedSHA1: string,
    onProgress?: (downloaded: number, total: number) => void
  ): Promise<void> {
    await downloadWithProgress(url, filePath, expectedSHA1, onProgress);
  }

  private withProgress<T>(type: string, item: string, promise: Promise<T>): Promise<T> {
    return promise.catch((error) => {
      const downloadError: DownloadError = {
        type: this.getErrorType(error),
        item,
        error: error.message,
        retryable: this.isRetryableError(error)
      };
      this.emit('error', downloadError);
      throw error;
    });
  }

  private emitProgress(type: string, item: string, downloaded: number, total: number): void {
    const progress: DownloadProgress = {
      type: type as any,
      item,
      downloaded,
      total
    };
    this.emit('progress', progress);
  }

  private getErrorType(error: Error): 'network' | 'checksum' | 'filesystem' | 'parse' {
    if (error.message.includes('HTTP')) return 'network';
    if (error.message.includes('checksum')) return 'checksum';
    if (error.message.includes('ENOENT') || error.message.includes('EACCES')) return 'filesystem';
    return 'parse';
  }

  private isRetryableError(error: Error): boolean {
    if (error.message.includes('HTTP 5')) return true;
    if (error.message.includes('ETIMEDOUT')) return true;
    if (error.message.includes('ECONNRESET')) return true;
    return false;
  }

  private isLibraryRequired(library: any, platform: string): boolean {
    if (!library.rules) {
      return true;
    }

    let allowed = false;
    for (const rule of library.rules) {
      if (this.matchesRule(rule, platform)) {
        allowed = rule.action === 'allow';
      }
    }

    return allowed;
  }

  private matchesRule(rule: any, platform: string): boolean {
    if (rule.os) {
      if (rule.os.name && rule.os.name !== platform) {
        return false;
      }
      if (rule.os.arch && rule.os.arch !== process.arch) {
        return false;
      }
    }
    return true;
  }

  private getPlatformKey(): string {
    const platform = process.platform;
    const arch = process.arch;
    
    if (platform === 'win32') return 'windows';
    if (platform === 'darwin') return 'osx';
    if (platform === 'linux') return 'linux';
    
    return 'windows'; // fallback
  }

  private enqueueDownload(task: () => Promise<void>): void {
    this.downloadQueue.push(task);
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    const maxConcurrent = this.config.maxConcurrentDownloads;
    const active: Promise<void>[] = [];

    while (this.downloadQueue.length > 0 || active.length > 0) {
      // Fill up to max concurrent downloads
      while (active.length < maxConcurrent && this.downloadQueue.length > 0) {
        const task = this.downloadQueue.shift()!;
        const promise = task()
          .catch((error) => {
            console.error('Download failed:', error);
          })
          .finally(() => {
            active.splice(active.indexOf(promise), 1);
          });
        active.push(promise);
      }

      // Wait for at least one download to complete
      if (active.length > 0) {
        await Promise.race(active);
      }
    }

    this.isProcessing = false;
  }

  cancelAllDownloads(): void {
    for (const controller of this.activeDownloads.values()) {
      controller.abort();
    }
    this.activeDownloads.clear();
    this.downloadQueue.length = 0;
  }
}