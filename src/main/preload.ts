import { contextBridge, ipcRenderer } from 'electron';
import {
  VersionFilter,
  VersionServiceResponse,
  VersionCatalogResult,
  VersionDetails,
  InstallState,
  UserVersionSelection,
  CustomVersionEntry
} from '../types/version.types.js';

export type VersionApi = {
  getCatalog: (filter?: VersionFilter) => Promise<VersionServiceResponse<VersionCatalogResult>>;
  getDetails: (versionId: string) => Promise<VersionServiceResponse<VersionDetails>>;
  refreshManifest: () => Promise<VersionServiceResponse<boolean>>;
  getInstallState: (versionId: string) => Promise<VersionServiceResponse<InstallState>>;
  getAllInstallStates: () => Promise<VersionServiceResponse<Record<string, InstallState>>>;
  startDownload: (versionId: string) => Promise<VersionServiceResponse<boolean>>;
  getUserSelection: () => Promise<VersionServiceResponse<UserVersionSelection>>;
  setDefaultVersion: (versionId: string) => Promise<VersionServiceResponse<boolean>>;
  addCustomVersion: (version: CustomVersionEntry) => Promise<VersionServiceResponse<boolean>>;
  removeCustomVersion: (versionId: string) => Promise<VersionServiceResponse<boolean>>;
};

const versionApi: VersionApi = {
  getCatalog: (filter) => ipcRenderer.invoke('version:getCatalog', filter),
  getDetails: (versionId) => ipcRenderer.invoke('version:getDetails', versionId),
  refreshManifest: () => ipcRenderer.invoke('version:refreshManifest'),
  getInstallState: (versionId) => ipcRenderer.invoke('version:getInstallState', versionId),
  getAllInstallStates: () => ipcRenderer.invoke('version:getAllInstallStates'),
  startDownload: (versionId) => ipcRenderer.invoke('version:startDownload', versionId),
  getUserSelection: () => ipcRenderer.invoke('version:getUserSelection'),
  setDefaultVersion: (versionId) => ipcRenderer.invoke('version:setDefaultVersion', versionId),
  addCustomVersion: (version) => ipcRenderer.invoke('version:addCustomVersion', version),
  removeCustomVersion: (versionId) => ipcRenderer.invoke('version:removeCustomVersion', versionId)
};

contextBridge.exposeInMainWorld('versionApi', versionApi);

export { };
