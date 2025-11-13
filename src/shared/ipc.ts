import {
  VersionFilter,
  VersionServiceResponse,
  VersionCatalogResult,
  VersionDetails,
  InstallState,
  UserVersionSelection,
  CustomVersionEntry
} from '../types/version.types.js';

export interface VersionApi {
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
}
