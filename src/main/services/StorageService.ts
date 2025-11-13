import Store from 'electron-store';
import {
  CachedManifest,
  InstallState,
  UserVersionSelection,
  CustomVersionEntry
} from '../../types/version.types.js';

interface StoreSchema {
  cachedManifests: Record<string, CachedManifest>;
  installStates: Record<string, InstallState>;
  userSelection: UserVersionSelection;
  customVersions: CustomVersionEntry[];
}

export class StorageService {
  private store: Store<StoreSchema>;

  constructor() {
    this.store = new Store<StoreSchema>({
      name: 'minecraft-version-manager',
      defaults: {
        cachedManifests: {},
        installStates: {},
        userSelection: {
          defaultVersion: null,
          lastUsedVersion: null
        },
        customVersions: []
      }
    });
  }

  getCachedManifest(sourceId: string): CachedManifest | null {
    const manifests = this.store.get('cachedManifests');
    return manifests[sourceId] || null;
  }

  setCachedManifest(sourceId: string, manifest: CachedManifest): void {
    const manifests = this.store.get('cachedManifests');
    manifests[sourceId] = manifest;
    this.store.set('cachedManifests', manifests);
  }

  getAllCachedManifests(): Record<string, CachedManifest> {
    return this.store.get('cachedManifests');
  }

  getInstallState(versionId: string): InstallState | null {
    const states = this.store.get('installStates');
    return states[versionId] || null;
  }

  getAllInstallStates(): Record<string, InstallState> {
    return this.store.get('installStates');
  }

  setInstallState(versionId: string, state: InstallState): void {
    const states = this.store.get('installStates');
    states[versionId] = state;
    this.store.set('installStates', states);
  }

  getUserSelection(): UserVersionSelection {
    return this.store.get('userSelection');
  }

  setDefaultVersion(versionId: string): void {
    const selection = this.store.get('userSelection');
    selection.defaultVersion = versionId;
    this.store.set('userSelection', selection);
  }

  setLastUsedVersion(versionId: string): void {
    const selection = this.store.get('userSelection');
    selection.lastUsedVersion = versionId;
    this.store.set('userSelection', selection);
  }

  getCustomVersions(): CustomVersionEntry[] {
    return this.store.get('customVersions');
  }

  addCustomVersion(version: CustomVersionEntry): void {
    const versions = this.store.get('customVersions');
    const existing = versions.find(v => v.id === version.id);
    if (existing) {
      throw new Error(`Custom version with id "${version.id}" already exists`);
    }
    versions.push(version);
    this.store.set('customVersions', versions);
  }

  removeCustomVersion(versionId: string): void {
    const versions = this.store.get('customVersions');
    const filtered = versions.filter(v => v.id !== versionId);
    this.store.set('customVersions', filtered);
  }

  clear(): void {
    this.store.clear();
  }
}
