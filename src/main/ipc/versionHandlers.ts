import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { VersionService } from '../services/VersionService.js';
import {
  VersionFilter,
  VersionServiceResponse,
  VersionCatalogResult,
  VersionDetails,
  InstallState,
  UserVersionSelection,
  CustomVersionEntry
} from '../../types/version.types.js';

export function registerVersionHandlers(versionService: VersionService): void {
  ipcMain.handle(
    'version:getCatalog',
    async (
      _event: IpcMainInvokeEvent,
      filter?: VersionFilter
    ): Promise<VersionServiceResponse<VersionCatalogResult>> => {
      try {
        const catalog = await versionService.getCatalog(filter);
        return {
          success: true,
          data: catalog,
          offline: catalog.offline
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:getDetails',
    async (
      _event: IpcMainInvokeEvent,
      versionId: string
    ): Promise<VersionServiceResponse<VersionDetails>> => {
      try {
        const details = await versionService.getVersionDetails(versionId);
        return {
          success: true,
          data: details
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:refreshManifest',
    async (_event: IpcMainInvokeEvent): Promise<VersionServiceResponse<boolean>> => {
      try {
        await versionService.refreshManifest();
        return {
          success: true,
          data: true
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:getInstallState',
    async (
      _event: IpcMainInvokeEvent,
      versionId: string
    ): Promise<VersionServiceResponse<InstallState>> => {
      try {
        const state = versionService.getInstallState(versionId);
        return {
          success: true,
          data: state
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:getAllInstallStates',
    async (
      _event: IpcMainInvokeEvent
    ): Promise<VersionServiceResponse<Record<string, InstallState>>> => {
      try {
        const states = versionService.getAllInstallStates();
        return {
          success: true,
          data: states
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:startDownload',
    async (
      _event: IpcMainInvokeEvent,
      versionId: string
    ): Promise<VersionServiceResponse<boolean>> => {
      try {
        await versionService.startDownload(versionId);
        return {
          success: true,
          data: true
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:getUserSelection',
    async (
      _event: IpcMainInvokeEvent
    ): Promise<VersionServiceResponse<UserVersionSelection>> => {
      try {
        const selection = versionService.getUserSelection();
        return {
          success: true,
          data: selection
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:setDefaultVersion',
    async (
      _event: IpcMainInvokeEvent,
      versionId: string
    ): Promise<VersionServiceResponse<boolean>> => {
      try {
        versionService.setDefaultVersion(versionId);
        return {
          success: true,
          data: true
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:addCustomVersion',
    async (
      _event: IpcMainInvokeEvent,
      version: CustomVersionEntry
    ): Promise<VersionServiceResponse<boolean>> => {
      try {
        versionService.addCustomVersion(version);
        return {
          success: true,
          data: true
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle(
    'version:removeCustomVersion',
    async (
      _event: IpcMainInvokeEvent,
      versionId: string
    ): Promise<VersionServiceResponse<boolean>> => {
      try {
        versionService.removeCustomVersion(versionId);
        return {
          success: true,
          data: true
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );
}
