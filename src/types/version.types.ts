export type VersionChannel =
  | 'release'
  | 'snapshot'
  | 'old_beta'
  | 'old_alpha'
  | 'custom'
  | 'unknown';

export type VersionSource = 'official' | 'community' | 'custom';

export interface RawVersionManifest {
  latest: {
    release?: string;
    snapshot?: string;
  };
  versions: RawVersionEntry[];
}

export interface RawVersionEntry {
  id: string;
  type: string;
  url: string;
  time: string;
  releaseTime: string;
  sha1?: string;
  complianceLevel?: number;
}

export interface CustomVersionEntry {
  id: string;
  name: string;
  type: 'custom';
  releaseTime: string;
  time: string;
  url?: string;
  path?: string;
  notes?: string;
}

export interface VersionRecord {
  id: string;
  displayName: string;
  channel: VersionChannel;
  source: VersionSource;
  type: string;
  releaseTime: string;
  time: string;
  url?: string;
  sha1?: string;
  complianceLevel?: number;
  createdAt: string;
  isLatest?: boolean;
}

export interface VersionDetails extends RawVersionEntry {
  arguments?: {
    game?: Array<string | { rules: unknown[]; value: string | string[] }>;
    jvm?: Array<string | { rules: unknown[]; value: string | string[] }>;
  };
  assetIndex?: {
    id: string;
    sha1: string;
    size: number;
    totalSize: number;
    url: string;
  };
  assets?: string;
  downloads?: {
    client?: {
      sha1: string;
      size: number;
      url: string;
    };
    server?: {
      sha1: string;
      size: number;
      url: string;
    };
  };
  libraries?: Array<{
    name: string;
    downloads?: {
      artifact?: {
        path: string;
        sha1: string;
        size: number;
        url: string;
      };
    };
  }>;
  mainClass?: string;
  minimumLauncherVersion?: number;
}

export interface CachedManifest {
  manifest: RawVersionManifest;
  timestamp: number;
  expiresAt: number;
  sourceId: string;
}

export type InstallStatus =
  | 'not_installed'
  | 'downloading'
  | 'installing'
  | 'installed'
  | 'failed';

export interface InstallState {
  versionId: string;
  status: InstallStatus;
  progress?: number;
  error?: string;
  updatedAt?: string;
}

export interface UserVersionSelection {
  defaultVersion: string | null;
  lastUsedVersion: string | null;
}

export interface VersionFilter {
  channels?: VersionChannel[];
  sources?: VersionSource[];
  searchQuery?: string;
  installedOnly?: boolean;
}

export interface VersionListItem extends VersionRecord {
  installState: InstallStatus;
}

export interface VersionServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  offline?: boolean;
}

export interface VersionCatalogResult {
  versions: VersionListItem[];
  latest: RawVersionManifest['latest'];
  sourceId: string;
  offline: boolean;
}
