import { ipcMain, shell, app, BrowserWindow } from 'electron';
import { IpcChannel, IpcResponse } from '../shared/types';

export function registerIpcHandlers(): void {
  ipcMain.handle(IpcChannel.GET_APP_VERSION, async (): Promise<IpcResponse<string>> => {
    try {
      return {
        success: true,
        data: app.getVersion(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  ipcMain.handle(
    IpcChannel.GET_APP_PATH,
    async (_event, name: string): Promise<IpcResponse<string>> => {
      try {
        const validPaths: Array<'home' | 'appData' | 'userData' | 'temp' | 'downloads'> = [
          'home',
          'appData',
          'userData',
          'temp',
          'downloads',
        ];
        if (!validPaths.includes(name as (typeof validPaths)[number])) {
          throw new Error(`Invalid path name: ${name}`);
        }
        return {
          success: true,
          data: app.getPath(name as (typeof validPaths)[number]),
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }
  );

  ipcMain.handle(
    IpcChannel.OPEN_EXTERNAL,
    async (_event, url: string): Promise<IpcResponse<void>> => {
      try {
        await shell.openExternal(url);
        return {
          success: true,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }
  );

  ipcMain.handle(IpcChannel.MINIMIZE_WINDOW, async (): Promise<IpcResponse<void>> => {
    try {
      const window = BrowserWindow.getFocusedWindow();
      window?.minimize();
      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  ipcMain.handle(IpcChannel.MAXIMIZE_WINDOW, async (): Promise<IpcResponse<void>> => {
    try {
      const window = BrowserWindow.getFocusedWindow();
      if (window?.isMaximized()) {
        window?.unmaximize();
      } else {
        window?.maximize();
      }
      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  ipcMain.handle(IpcChannel.CLOSE_WINDOW, async (): Promise<IpcResponse<void>> => {
    try {
      const window = BrowserWindow.getFocusedWindow();
      window?.close();
      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });
}
