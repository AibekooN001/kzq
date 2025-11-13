import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('profileAPI', {
  getAll: () => ipcRenderer.invoke('profiles:getAll'),
  get: (id: string) => ipcRenderer.invoke('profiles:get', id),
  create: (data: any) => ipcRenderer.invoke('profiles:create', data),
  update: (id: string, updates: any) => ipcRenderer.invoke('profiles:update', id, updates),
  delete: (id: string) => ipcRenderer.invoke('profiles:delete', id),
  duplicate: (id: string, newName: string) => ipcRenderer.invoke('profiles:duplicate', id, newName),
  setDefault: (id: string) => ipcRenderer.invoke('profiles:setDefault', id),
  getDefault: () => ipcRenderer.invoke('profiles:getDefault'),
});

contextBridge.exposeInMainWorld('skinAPI', {
  upload: (profileId: string, skinFilePath: string) =>
    ipcRenderer.invoke('skin:upload', profileId, skinFilePath),
  delete: (profileId: string) => ipcRenderer.invoke('skin:delete', profileId),
  getPath: (profileId: string) => ipcRenderer.invoke('skin:getPath', profileId),
  getPreviewPath: (profileId: string) => ipcRenderer.invoke('skin:getPreviewPath', profileId),
  validate: (filePath: string) => ipcRenderer.invoke('skin:validate', filePath),
});

contextBridge.exposeInMainWorld('launchAPI', {
  minecraft: (profileId: string) => ipcRenderer.invoke('launch:minecraft', profileId),
});

declare global {
  interface Window {
    profileAPI: typeof profileAPI;
    skinAPI: typeof skinAPI;
    launchAPI: typeof launchAPI;
  }
}

export {};
