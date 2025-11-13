import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannel, IpcResponse } from '../shared/types';

const api = {
  getAppVersion: (): Promise<IpcResponse<string>> => {
    return ipcRenderer.invoke(IpcChannel.GET_APP_VERSION);
  },

  getAppPath: (name: string): Promise<IpcResponse<string>> => {
    return ipcRenderer.invoke(IpcChannel.GET_APP_PATH, name);
  },

  openExternal: (url: string): Promise<IpcResponse<void>> => {
    return ipcRenderer.invoke(IpcChannel.OPEN_EXTERNAL, url);
  },

  minimizeWindow: (): Promise<IpcResponse<void>> => {
    return ipcRenderer.invoke(IpcChannel.MINIMIZE_WINDOW);
  },

  maximizeWindow: (): Promise<IpcResponse<void>> => {
    return ipcRenderer.invoke(IpcChannel.MAXIMIZE_WINDOW);
  },

  closeWindow: (): Promise<IpcResponse<void>> => {
    return ipcRenderer.invoke(IpcChannel.CLOSE_WINDOW);
  },
};

export type ElectronApi = typeof api;

contextBridge.exposeInMainWorld('electronAPI', api);
