import { describe, it, expect, beforeEach, vi } from 'vitest';

const handlers = new Map<string, (...args: unknown[]) => unknown>();

vi.mock('electron', () => ({
  ipcMain: {
    handle: (channel: string, handler: (...args: unknown[]) => unknown) => {
      handlers.set(channel, handler);
    }
  }
}));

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
  }

  return {
    default: MockStore
  };
});

import { registerVersionHandlers } from '../src/main/ipc/versionHandlers.js';
import { VersionService } from '../src/main/services/VersionService.js';
import { StorageService } from '../src/main/services/StorageService.js';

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
    }
  ]
};

describe('IPC handlers', () => {
  beforeEach(() => {
    handlers.clear();
    vi.restoreAllMocks();
  });

  it('responds to catalog requests via IPC', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => manifestPayload
    } as Response);

    const storage = new StorageService();
    const service = new VersionService(storage, { now: () => Date.now() });
    registerVersionHandlers(service);

    const handler = handlers.get('version:getCatalog');
    expect(handler).toBeDefined();

    const response = (await handler?.({}, {})) as { success: boolean; data?: { versions: unknown[] } };
    expect(response?.success).toBe(true);
    expect(response?.data?.versions).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns error response when manifest fetch fails', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('Network error'));

    const storage = new StorageService();
    const service = new VersionService(storage, { now: () => Date.now() });
    registerVersionHandlers(service);

    const handler = handlers.get('version:getCatalog');
    const response = (await handler?.({}, {})) as { success: boolean; error?: string };
    expect(response?.success).toBe(false);
    expect(response?.error).toContain('Network error');
  });
});
