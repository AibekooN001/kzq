import { StorageService } from './StorageService.js';
import {
  RawVersionManifest,
  RawVersionEntry,
  VersionRecord,
  VersionDetails,
  InstallState,
  VersionFilter,
  UserVersionSelection,
  CustomVersionEntry,
  VersionChannel,
  VersionSource,
  VersionListItem,
  VersionCatalogResult,
  InstallStatus
} from '../../types/version.types.js';

interface ManifestSource {
  id: string;
  label: string;
  url: string;
  sourceType: VersionSource;
}

interface ManifestFetchResult {
  manifest: RawVersionManifest;
  source: ManifestSource;
  offline: boolean;
  fetchedAt: number;
}

interface VersionServiceOptions {
  refreshIntervalMs?: number;
  sources?: ManifestSource[];
  now?: () => number;
}

const DEFAULT_REFRESH_INTERVAL = 1000 * 60 * 60 * 6; // 6 hours by default
const DEFAULT_SOURCES: ManifestSource[] = [
  {
    id: 'mojang-official',
    label: 'Mojang Official',
    url: 'https://launchermeta.mojang.com/mc/game/version_manifest_v2.json',
    sourceType: 'official'
  },
  {
    id: 'bmclapi-mirror',
    label: 'BMCLAPI Mirror',
    url: 'https://bmclapi2.bangbang93.com/minecraft/version_manifest_v2.json',
    sourceType: 'community'
  }
];

export class VersionService {
  private readonly storageService: StorageService;
  private readonly refreshIntervalMs: number;
  private readonly manifestSources: ManifestSource[];
  private readonly now: () => number;

  constructor(storageService: StorageService, options: VersionServiceOptions = {}) {
    this.storageService = storageService;
    this.refreshIntervalMs = options.refreshIntervalMs ?? DEFAULT_REFRESH_INTERVAL;
    this.manifestSources = options.sources ?? DEFAULT_SOURCES;
    this.now = options.now ?? (() => Date.now());
  }

  private mapChannel(type: string): VersionChannel {
    switch (type) {
      case 'release':
        return 'release';
      case 'snapshot':
        return 'snapshot';
      case 'old_beta':
        return 'old_beta';
      case 'old_alpha':
        return 'old_alpha';
      case 'custom':
        return 'custom';
      default:
        return 'unknown';
    }
  }

  private mapToVersionRecord(entry: RawVersionEntry, source: ManifestSource): VersionRecord {
    return {
      id: entry.id,
      displayName: entry.id,
      channel: this.mapChannel(entry.type),
      source: source.sourceType,
      type: entry.type,
      releaseTime: entry.releaseTime,
      time: entry.time,
      url: entry.url,
      sha1: entry.sha1,
      complianceLevel: entry.complianceLevel,
      createdAt: entry.time
    };
  }

  private mapCustomToVersionRecord(entry: CustomVersionEntry): VersionRecord {
    return {
      id: entry.id,
      displayName: entry.name,
      channel: 'custom',
      source: 'custom',
      type: 'custom',
      releaseTime: entry.releaseTime,
      time: entry.time,
      url: entry.url,
      createdAt: entry.time
    };
  }

  private validateManifest(data: unknown): RawVersionManifest {
    if (!data || typeof data !== 'object') {
      throw new Error('Manifest payload is not an object');
    }

    const manifest = data as Partial<RawVersionManifest>;

    if (!manifest.versions || !Array.isArray(manifest.versions)) {
      throw new Error('Manifest payload missing versions array');
    }

    for (const version of manifest.versions) {
      if (
        !version ||
        typeof version.id !== 'string' ||
        typeof version.type !== 'string' ||
        typeof version.url !== 'string'
      ) {
        throw new Error('Manifest contains invalid version entry');
      }
    }

    if (!manifest.latest) {
      manifest.latest = {};
    }

    return manifest as RawVersionManifest;
  }

  private async fetchManifestFromSource(source: ManifestSource): Promise<RawVersionManifest> {
    const response = await fetch(source.url, {
      headers: {
        'user-agent': 'minecraft-launcher/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch manifest from ${source.label}: ${response.status}`);
    }

    const payload = await response.json();
    return this.validateManifest(payload);
  }

  async getManifest(forceRefresh = false): Promise<ManifestFetchResult> {
    const now = this.now();
    const cachedManifests = this.storageService.getAllCachedManifests();

    if (!forceRefresh) {
      for (const source of this.manifestSources) {
        const cached = cachedManifests[source.id];
        if (cached && cached.expiresAt > now) {
          return {
            manifest: cached.manifest,
            source,
            offline: false,
            fetchedAt: cached.timestamp
          };
        }
      }
    }

    const errors: string[] = [];
    for (const source of this.manifestSources) {
      try {
        const manifest = await this.fetchManifestFromSource(source);
        const cachedManifest = {
          manifest,
          timestamp: now,
          expiresAt: now + this.refreshIntervalMs,
          sourceId: source.id
        };
        this.storageService.setCachedManifest(source.id, cachedManifest);
        return {
          manifest,
          source,
          offline: false,
          fetchedAt: cachedManifest.timestamp
        };
      } catch (error) {
        errors.push(
          `[${source.id}] ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    for (const source of this.manifestSources) {
      const cached = cachedManifests[source.id];
      if (cached) {
        return {
          manifest: cached.manifest,
          source,
          offline: true,
          fetchedAt: cached.timestamp
        };
      }
    }

    throw new Error(errors.join('; ') || 'Unable to fetch any version manifest sources');
  }

  async getCatalog(filter?: VersionFilter): Promise<VersionCatalogResult> {
    const manifestResult = await this.getManifest();
    const { manifest, source, offline } = manifestResult;

    const customVersions = this.storageService.getCustomVersions();
    const installStates = this.storageService.getAllInstallStates();

    let versionRecords: VersionRecord[] = [
      ...manifest.versions.map(v => this.mapToVersionRecord(v, source)),
      ...customVersions.map(v => this.mapCustomToVersionRecord(v))
    ];

    if (filter) {
      if (filter.channels && filter.channels.length > 0) {
        versionRecords = versionRecords.filter(v => filter.channels!.includes(v.channel));
      }

      if (filter.sources && filter.sources.length > 0) {
        versionRecords = versionRecords.filter(v => filter.sources!.includes(v.source));
      }

      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        versionRecords = versionRecords.filter(
          v =>
            v.id.toLowerCase().includes(query) || v.displayName.toLowerCase().includes(query)
        );
      }

      if (filter.installedOnly) {
        versionRecords = versionRecords.filter(v => {
          const state = installStates[v.id];
          return state && state.status === 'installed';
        });
      }
    }

    versionRecords.sort((a, b) => (a.releaseTime < b.releaseTime ? 1 : -1));

    const latestRelease = manifest.latest.release;
    const latestSnapshot = manifest.latest.snapshot;

    const versionList: VersionListItem[] = versionRecords.map(record => ({
      ...record,
      installState: installStates[record.id]?.status ?? 'not_installed',
      isLatest:
        record.id === latestRelease || record.id === latestSnapshot ? true : undefined
    }));

    return {
      versions: versionList,
      latest: manifest.latest,
      sourceId: source.id,
      offline
    };
  }

  async getVersionDetails(versionId: string): Promise<VersionDetails> {
    const manifestResult = await this.getManifest();
    const version = manifestResult.manifest.versions.find(v => v.id === versionId);

    if (version) {
      const response = await fetch(version.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch version details: ${response.status}`);
      }
      return (await response.json()) as VersionDetails;
    }

    const customVersions = this.storageService.getCustomVersions();
    const customVersion = customVersions.find(v => v.id === versionId);
    if (customVersion && customVersion.url) {
      const response = await fetch(customVersion.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch custom version details: ${response.status}`);
      }
      return (await response.json()) as VersionDetails;
    }

    throw new Error(`Version ${versionId} not found`);
  }

  async refreshManifest(sourceId?: string): Promise<RawVersionManifest> {
    if (sourceId) {
      const source = this.manifestSources.find(s => s.id === sourceId);
      if (!source) {
        throw new Error(`Unknown manifest source: ${sourceId}`);
      }
      const manifest = await this.fetchManifestFromSource(source);
      const now = this.now();
      this.storageService.setCachedManifest(source.id, {
        manifest,
        timestamp: now,
        expiresAt: now + this.refreshIntervalMs,
        sourceId: source.id
      });
      return manifest;
    }

    const result = await this.getManifest(true);
    return result.manifest;
  }

  getInstallState(versionId: string): InstallState {
    const state = this.storageService.getInstallState(versionId);
    if (state) {
      return state;
    }
    return {
      versionId,
      status: 'not_installed',
      updatedAt: new Date(this.now()).toISOString()
    };
  }

  getAllInstallStates(): Record<string, InstallState> {
    return this.storageService.getAllInstallStates();
  }

  updateInstallState(
    versionId: string,
    status: InstallStatus,
    progress?: number,
    error?: string
  ): void {
    const state: InstallState = {
      versionId,
      status,
      progress,
      error,
      updatedAt: new Date(this.now()).toISOString()
    };
    this.storageService.setInstallState(versionId, state);
  }

  async startDownload(versionId: string): Promise<void> {
    this.updateInstallState(versionId, 'downloading', 0);

    try {
      const details = await this.getVersionDetails(versionId);

      if (!details.downloads?.client?.url) {
        throw new Error('Client download URL not found');
      }

      this.updateInstallState(versionId, 'downloading', 50);
      await new Promise(resolve => setTimeout(resolve, 500));

      this.updateInstallState(versionId, 'installing', 75);
      await new Promise(resolve => setTimeout(resolve, 500));

      this.updateInstallState(versionId, 'installed', 100);
    } catch (error) {
      this.updateInstallState(
        versionId,
        'failed',
        0,
        error instanceof Error ? error.message : String(error)
      );
      throw error;
    }
  }

  getUserSelection(): UserVersionSelection {
    return this.storageService.getUserSelection();
  }

  setDefaultVersion(versionId: string): void {
    this.storageService.setDefaultVersion(versionId);
  }

  setLastUsedVersion(versionId: string): void {
    this.storageService.setLastUsedVersion(versionId);
  }

  getLatestVersions(): RawVersionManifest['latest'] | null {
    const manifests = this.storageService.getAllCachedManifests();
    for (const source of this.manifestSources) {
      const cached = manifests[source.id];
      if (cached) {
        return cached.manifest.latest;
      }
    }
    return null;
  }

  addCustomVersion(version: CustomVersionEntry): void {
    this.storageService.addCustomVersion(version);
  }

  removeCustomVersion(versionId: string): void {
    this.storageService.removeCustomVersion(versionId);
  }

  getCustomVersions(): CustomVersionEntry[] {
    return this.storageService.getCustomVersions();
  }
}
