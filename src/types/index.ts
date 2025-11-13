export interface MinecraftVersion {
  id: string;
  type: 'release' | 'snapshot' | 'old_beta' | 'old_alpha';
  url: string;
  time: string;
  releaseTime: string;
  complianceLevel: number;
}

export interface VersionManifest {
  latest: {
    release: string;
    snapshot: string;
  };
  versions: MinecraftVersion[];
}

export interface VersionInfo {
  id: string;
  inheritsFrom?: string;
  type: string;
  time: string;
  releaseTime: string;
  minimumLauncherVersion?: number;
  downloads: {
    client: {
      sha1: string;
      size: number;
      url: string;
    };
    server?: {
      sha1: string;
      size: number;
      url: string;
    };
    client_mappings?: {
      sha1: string;
      size: number;
      url: string;
    };
    server_mappings?: {
      sha1: string;
      size: number;
      url: string;
    };
  };
  logging?: {
    client: {
      argument: string;
      file: {
        id: string;
        sha1: string;
        size: number;
        url: string;
      };
    };
  };
  mainClass: string;
  minecraftArguments?: string;
  arguments?: {
    game: string[];
    jvm: string[];
  };
  minimumJavaVersion?: {
    majorVersion: number;
    component: string;
  };
  assetIndex?: {
    id: string;
    sha1: string;
    size: number;
    url: string;
    totalSize: number;
  };
  assets: string;
  libraries: Library[];
  javaVersion?: {
    component: string;
    majorVersion: number;
  };
}

export interface Library {
  name: string;
  downloads: {
    artifact: {
      path: string;
      sha1: string;
      size: number;
      url: string;
    };
    classifiers?: Record<string, {
      path: string;
      sha1: string;
      size: number;
      url: string;
    }>;
  };
  rules?: Rule[];
  natives?: Record<string, string>;
}

export interface Rule {
  action: 'allow' | 'disallow';
  os?: {
    name?: string;
    arch?: string;
    version?: string;
  };
  features?: Record<string, boolean>;
}

export interface AssetIndex {
  objects: Record<string, {
    hash: string;
    size: number;
  }>;
  map_to_resources?: boolean;
  virtual?: boolean;
}

export interface Asset {
  hash: string;
  size: number;
  url: string;
}

export interface DownloadProgress {
  type: 'version' | 'client' | 'library' | 'asset' | 'jvm' | 'resource';
  item: string;
  downloaded: number;
  total: number;
  speed?: number;
  eta?: number;
}

export interface DownloadError {
  type: 'network' | 'checksum' | 'filesystem' | 'parse';
  item: string;
  error: string;
  retryable: boolean;
}

export interface LaunchConfig {
  version: string;
  username: string;
  uuid: string;
  accessToken: string;
  userType: 'mojang' | 'legacy';
  gameDir: string;
  assetsDir: string;
  resourcePackDir: string;
  dataDir: string;
  gameArgs: string[];
  jvmArgs: string[];
  mainClass: string;
  classpath: string[];
  width: number;
  height: number;
  fullscreen: boolean;
  demo: boolean;
  customResolution?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  version: string;
  gameDir: string;
  javaDir?: string;
  jvmArgs?: string[];
  gameArgs?: string[];
  width?: number;
  height?: number;
  fullscreen?: boolean;
  lastUsed?: Date;
  created: Date;
}

export interface CacheConfig {
  rootDir: string;
  versionsDir: string;
  librariesDir: string;
  assetsDir: string;
  jvmDir: string;
  tempDir: string;
}

export interface DownloadManagerConfig {
  maxConcurrentDownloads: number;
  retryAttempts: number;
  retryDelay: number;
  timeout: number;
  cacheConfig: CacheConfig;
}