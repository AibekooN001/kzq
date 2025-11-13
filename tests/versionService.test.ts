import { describe, it, beforeEach, expect, vi } from 'vitest';
import { VersionService } from '../src/main/services/VersionService.js';
import { StorageService } from '../src/main/services/StorageService.js';
import { InstallState } from '../src/types/version.types.js';

vi.mock('electron-store', () => {
  class MockStore<T extends Record<string, unknown>> {
    private store: T;

    constructor(options: { defaults: T }) {
      this.store = structuredClone(options.defaults);
    }

    get<K extends keyof T>(key: K): T[K] {
      return structuredClone(this.store[key]);
    }

    set<K extends keyof T>(key: K, value: T[K]): void {
      this.store[key] = structuredClone(value);
    }

    clear(): void {
      for (const key of Object.keys(this.store)) {
        // @ts-expect-error - resetting to undefined for mock purposes
        this.store[key] = undefined;
      }
    }
  }

  return {
    default: MockStore
  };
});

const manifestPayload = {
  latest: {
    release: '1.20.1',
    snapshot: '1.21-pre1'
  },
  versions: [
    {
      id: '1.21-pre1',
      type: 'snapshot',
      url: 'https://example.com/1.21-pre1.json',
      time: '2024-05-01T10:00:00Z',
      releaseTime: '2024-05-01T10:00:00Z',
      sha1: 'abc'
    },
    {
      id: '1.20.1',
      type: 'release',
      url: 'https://example.com/1.20.1.json',
      time: '2023-09-01T10:00:00Z',
      releaseTime: '2023-09-01T10:00:00Z',
      sha1: 'def'
    }
  ]
};

describe('VersionService', () => {
  let storage: StorageService;
  let service: VersionService;
  const now = () => Date.parse('2024-06-01T00:00:00Z');

  beforeEach(() => {
    vi.restoreAllMocks();
    storage = new StorageService();
    service = new VersionService(storage, { now });
  });

  it('fetches manifest from remote source and caches it', async () => {
    const fetchMock = vi
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => manifestPayload
      } as Response);

    const catalog = await service.getCatalog();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(catalog.versions).toHaveLength(2);
    expect(catalog.offline).toBe(false);

    // Subsequent call should use cache without additional fetches
    const catalog2 = await service.getCatalog();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(catalog2.versions).toHaveLength(2);
  });

  it('falls back to cached manifest when offline', async () => {
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => manifestPayload
      } as Response)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'));

    await service.getCatalog();

    const offlineResult = await service.getManifest(true);
    expect(offlineResult.offline).toBe(true);

    const offlineCatalog = await service.getCatalog();
    expect(offlineCatalog.versions).toHaveLength(2);
  });

  it('includes custom versions in catalog', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => manifestPayload
    } as Response);

    await service.addCustomVersion({
      id: 'fabric-loader',
      name: 'Fabric Modded',
      type: 'custom',
      releaseTime: '2024-04-01T00:00:00Z',
      time: '2024-04-01T00:00:00Z',
      url: 'https://example.com/fabric.json'
    });

    const catalog = await service.getCatalog();
    const fabric = catalog.versions.find(v => v.id === 'fabric-loader');

    expect(fabric).toBeDefined();
    expect(fabric?.source).toBe('custom');
  });

  it('tracks install state updates', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => manifestPayload
    } as Response);

    const versionId = manifestPayload.versions[0].id;

    service.updateInstallState(versionId, 'downloading', 10);
    let state = service.getInstallState(versionId);
    expect(state.status).toBe('downloading');
    expect(state.progress).toBe(10);

    service.updateInstallState(versionId, 'installed', 100);
    state = service.getInstallState(versionId);
    expect(state.status).toBe('installed');
    expect(state.progress).toBe(100);
  });
});
