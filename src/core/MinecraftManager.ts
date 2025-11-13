import { EventEmitter } from 'events';
import { join } from 'path';
import { homedir } from 'os';
import { 
  DownloadManager
} from '../core/DownloadManager.js';
import { 
  ProfileManager, 
  CacheManager, 
  LaunchManager 
} from '../managers/index.js';
import { 
  DownloadProgress, 
  DownloadError, 
  Profile, 
  LaunchConfig,
  VersionManifest,
  VersionInfo,
  DownloadManagerConfig,
  CacheConfig
} from '../types/index.js';

export interface MinecraftManagerConfig {
  cacheDir?: string;
  maxConcurrentDownloads?: number;
  retryAttempts?: number;
  retryDelay?: number;
  timeout?: number;
}

export class MinecraftManager extends EventEmitter {
  private downloadManager: DownloadManager;
  private profileManager: ProfileManager;
  private cacheManager: CacheManager;
  private launchManager: LaunchManager;
  private config: Required<MinecraftManagerConfig>;

  constructor(config: MinecraftManagerConfig = {}) {
    super();
    
    this.config = {
      cacheDir: config.cacheDir || join(homedir(), '.minecraft-freeplay'),
      maxConcurrentDownloads: config.maxConcurrentDownloads || 4,
      retryAttempts: config.retryAttempts || 3,
      retryDelay: config.retryDelay || 1000,
      timeout: config.timeout || 30000
    };

    const cacheConfig: CacheConfig = {
      rootDir: this.config.cacheDir,
      versionsDir: join(this.config.cacheDir, 'versions'),
      librariesDir: join(this.config.cacheDir, 'libraries'),
      assetsDir: join(this.config.cacheDir, 'assets'),
      jvmDir: join(this.config.cacheDir, 'jvm'),
      tempDir: join(this.config.cacheDir, 'temp')
    };

    const downloadConfig: DownloadManagerConfig = {
      maxConcurrentDownloads: this.config.maxConcurrentDownloads,
      retryAttempts: this.config.retryAttempts,
      retryDelay: this.config.retryDelay,
      timeout: this.config.timeout,
      cacheConfig
    };

    this.downloadManager = new DownloadManager(downloadConfig);
    this.profileManager = new ProfileManager(this.config.cacheDir);
    this.cacheManager = new CacheManager(cacheConfig);
    this.launchManager = new LaunchManager();

    this.setupEventForwarding();
  }

  async initialize(): Promise<void> {
    await this.cacheManager.initialize();
    await this.cacheManager.cleanupTempFiles();
  }

  async getAvailableVersions(): Promise<VersionManifest> {
    return await this.downloadManager.downloadVersionManifest();
  }

  async installVersion(versionId: string): Promise<void> {
    try {
      this.emit('install-start', { versionId });

      // Get version manifest
      const manifest = await this.getAvailableVersions();
      const versionInfo = manifest.versions.find(v => v.id === versionId);
      
      if (!versionInfo) {
        throw new Error(`Version ${versionId} not found`);
      }

      // Download version info
      const versionData = await this.downloadManager.downloadVersionInfo(versionId, versionInfo.url);

      // Handle inheritance (for versions that inherit from others)
      const completeVersionInfo = await this.resolveInheritance(versionData);

      // Download client jar
      await this.downloadManager.downloadClientJar(completeVersionInfo);

      // Download libraries
      await this.downloadManager.downloadLibraries(completeVersionInfo);

      // Download assets
      await this.downloadManager.downloadAssets(completeVersionInfo);

      this.emit('install-complete', { versionId });
    } catch (error) {
      this.emit('install-error', { versionId, error });
      throw error;
    }
  }

  async createProfile(name: string, version: string, gameDir?: string): Promise<Profile> {
    return await this.profileManager.createProfile(name, version, gameDir);
  }

  async getProfiles(): Promise<Profile[]> {
    return await this.profileManager.loadProfiles();
  }

  async getProfile(profileId: string): Promise<Profile | null> {
    return await this.profileManager.getProfile(profileId);
  }

  async updateProfile(profileId: string, updates: Partial<Profile>): Promise<Profile | null> {
    return await this.profileManager.updateProfile(profileId, updates);
  }

  async deleteProfile(profileId: string): Promise<boolean> {
    return await this.profileManager.deleteProfile(profileId);
  }

  async launchProfile(profileId: string): Promise<void> {
    try {
      const profile = await this.getProfile(profileId);
      if (!profile) {
        throw new Error(`Profile ${profileId} not found`);
      }

      // Ensure version is installed
      await this.installVersion(profile.version);

      // Get version info
      const manifest = await this.getAvailableVersions();
      const versionInfo = manifest.versions.find(v => v.id === profile.version);
      
      if (!versionInfo) {
        throw new Error(`Version ${profile.version} not found`);
      }

      const versionData = await this.downloadManager.downloadVersionInfo(profile.version, versionInfo.url);
      const completeVersionInfo = await this.resolveInheritance(versionData);

      // Create launch configuration
      const launchConfig = await this.launchManager.createLaunchConfig(
        completeVersionInfo,
        profile,
        this.config.cacheDir,
        this.cacheManager.config.librariesDir,
        this.cacheManager.config.assetsDir
      );

      // Launch the game
      await this.launchManager.launchGame(launchConfig);

      // Update last used
      await this.profileManager.setLastUsed(profileId);

    } catch (error) {
      this.emit('launch-error', { profileId, error });
      throw error;
    }
  }

  async stopGame(): Promise<void> {
    await this.launchManager.stopGame();
  }

  isGameRunning(): boolean {
    return this.launchManager.isGameRunning();
  }

  async getCacheInfo(): Promise<{
    totalSize: number;
    versionsSize: number;
    librariesSize: number;
    assetsSize: number;
    jvmSize: number;
  }> {
    return await this.cacheManager.getCacheInfo();
  }

  async clearCache(): Promise<void> {
    await this.cacheManager.clearCache();
  }

  async clearVersionCache(versionId: string): Promise<void> {
    await this.cacheManager.clearVersionCache(versionId);
  }

  async clearAssetCache(): Promise<void> {
    await this.cacheManager.clearAssetCache();
  }

  async clearLibraryCache(): Promise<void> {
    await this.cacheManager.clearLibraryCache();
  }

  async validateCache(): Promise<{
    validFiles: number;
    invalidFiles: number;
    totalFiles: number;
  }> {
    return await this.cacheManager.validateCache();
  }

  cancelAllDownloads(): void {
    this.downloadManager.cancelAllDownloads();
  }

  private async resolveInheritance(versionInfo: VersionInfo): Promise<VersionInfo> {
    if (!versionInfo.inheritsFrom) {
      return versionInfo;
    }

    // Get parent version info
    const manifest = await this.getAvailableVersions();
    const parentVersion = manifest.versions.find(v => v.id === versionInfo.inheritsFrom);
    
    if (!parentVersion) {
      throw new Error(`Parent version ${versionInfo.inheritsFrom} not found`);
    }

    const parentInfo = await this.downloadManager.downloadVersionInfo(
      versionInfo.inheritsFrom,
      parentVersion.url
    );

    // Recursively resolve parent inheritance
    const resolvedParent = await this.resolveInheritance(parentInfo);

    // Merge parent and child version info
    return {
      ...resolvedParent,
      ...versionInfo,
      // Merge libraries
      libraries: [...resolvedParent.libraries, ...(versionInfo.libraries || [])],
      // Merge arguments
      arguments: {
        game: [
          ...(resolvedParent.arguments?.game || []),
          ...(versionInfo.arguments?.game || [])
        ],
        jvm: [
          ...(resolvedParent.arguments?.jvm || []),
          ...(versionInfo.arguments?.jvm || [])
        ]
      },
      // Use child's mainClass if specified, otherwise parent's
      mainClass: versionInfo.mainClass || resolvedParent.mainClass,
      // Use child's minecraftArguments if specified, otherwise parent's
      minecraftArguments: versionInfo.minecraftArguments || resolvedParent.minecraftArguments
    };
  }

  private setupEventForwarding(): void {
    // Forward download progress events
    this.downloadManager.on('progress', (progress: DownloadProgress) => {
      this.emit('progress', progress);
    });

    // Forward download error events
    this.downloadManager.on('error', (error: DownloadError) => {
      this.emit('error', error);
    });

    // Forward launch events
    this.launchManager.on('launch-start', (data) => {
      this.emit('launch-start', data);
    });

    this.launchManager.on('game-output', (data) => {
      this.emit('game-output', data);
    });

    this.launchManager.on('game-exit', (data) => {
      this.emit('game-exit', data);
    });

    this.launchManager.on('launch-error', (error) => {
      this.emit('launch-error', error);
    });
  }
}