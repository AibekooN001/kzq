import { create } from 'zustand';
import {
  VersionListItem,
  VersionFilter,
  VersionDetails,
  UserVersionSelection,
  CustomVersionEntry
} from '../../types/version.types.js';
import type { VersionApi } from '../../shared/ipc.js';

interface VersionStoreState {
  versions: VersionListItem[];
  selectedVersion: VersionListItem | null;
  versionDetails: VersionDetails | null;
  userSelection: UserVersionSelection | null;
  filter: VersionFilter;
  loading: boolean;
  error: string | null;
  offline: boolean;
  latestRelease: string | null;
  latestSnapshot: string | null;

  setFilter: (filter: Partial<VersionFilter>) => void;
  loadVersions: () => Promise<void>;
  selectVersion: (version: VersionListItem | null) => void;
  loadVersionDetails: (versionId: string) => Promise<void>;
  refreshManifest: () => Promise<void>;
  downloadVersion: (versionId: string) => Promise<void>;
  setDefaultVersion: (versionId: string) => Promise<void>;
  addCustomVersion: (version: CustomVersionEntry) => Promise<void>;
  removeCustomVersion: (versionId: string) => Promise<void>;
  clearError: () => void;
}

declare global {
  interface Window {
    versionApi: VersionApi;
  }
}

export const useVersionStore = create<VersionStoreState>((set, get) => ({
  versions: [],
  selectedVersion: null,
  versionDetails: null,
  userSelection: null,
  filter: {},
  loading: false,
  error: null,
  offline: false,
  latestRelease: null,
  latestSnapshot: null,

  setFilter: (newFilter: Partial<VersionFilter>) => {
    set({ filter: { ...get().filter, ...newFilter } });
    void get().loadVersions();
  },

  loadVersions: async () => {
    set({ loading: true, error: null });
    try {
      const response = await window.versionApi.getCatalog(get().filter);
      if (response.success && response.data) {
        set({
          versions: response.data.versions,
          offline: response.data.offline,
          latestRelease: response.data.latest.release || null,
          latestSnapshot: response.data.latest.snapshot || null,
          loading: false
        });
      } else {
        set({
          error: response.error || 'Failed to load versions',
          loading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        loading: false
      });
    }
  },

  selectVersion: (version: VersionListItem | null) => {
    set({ selectedVersion: version, versionDetails: null });
    if (version) {
      void get().loadVersionDetails(version.id);
    }
  },

  loadVersionDetails: async (versionId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await window.versionApi.getDetails(versionId);
      if (response.success && response.data) {
        set({ versionDetails: response.data, loading: false });
      } else {
        set({
          error: response.error || 'Failed to load version details',
          loading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        loading: false
      });
    }
  },

  refreshManifest: async () => {
    set({ loading: true, error: null });
    try {
      const response = await window.versionApi.refreshManifest();
      if (response.success) {
        await get().loadVersions();
      } else {
        set({
          error: response.error || 'Failed to refresh manifest',
          loading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        loading: false
      });
    }
  },

  downloadVersion: async (versionId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await window.versionApi.startDownload(versionId);
      if (response.success) {
        await get().loadVersions();
        set({ loading: false });
      } else {
        set({
          error: response.error || 'Failed to download version',
          loading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        loading: false
      });
    }
  },

  setDefaultVersion: async (versionId: string) => {
    set({ error: null });
    try {
      const response = await window.versionApi.setDefaultVersion(versionId);
      if (response.success) {
        const selectionResponse = await window.versionApi.getUserSelection();
        if (selectionResponse.success && selectionResponse.data) {
          set({ userSelection: selectionResponse.data });
        }
      } else {
        set({ error: response.error || 'Failed to set default version' });
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error) });
    }
  },

  addCustomVersion: async (version: CustomVersionEntry) => {
    set({ loading: true, error: null });
    try {
      const response = await window.versionApi.addCustomVersion(version);
      if (response.success) {
        await get().loadVersions();
        set({ loading: false });
      } else {
        set({
          error: response.error || 'Failed to add custom version',
          loading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        loading: false
      });
    }
  },

  removeCustomVersion: async (versionId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await window.versionApi.removeCustomVersion(versionId);
      if (response.success) {
        await get().loadVersions();
        set({ loading: false });
      } else {
        set({
          error: response.error || 'Failed to remove custom version',
          loading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        loading: false
      });
    }
  },

  clearError: () => {
    set({ error: null });
  }
}));
