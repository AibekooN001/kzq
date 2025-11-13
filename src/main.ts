import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { ProfileStore } from './storage/ProfileStore';
import { SkinManager } from './skin/SkinManager';
import { Profile, ProfileSettings } from './models/Profile';

let mainWindow: BrowserWindow | null;
let profileStore: ProfileStore;
let skinManager: SkinManager;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
  });

  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    const indexPath = path.join(__dirname, 'renderer', 'index.html');
    mainWindow.loadFile(indexPath);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', () => {
  profileStore = new ProfileStore();
  skinManager = new SkinManager(profileStore);
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

ipcMain.handle('profiles:getAll', async () => {
  const profiles = profileStore.getAllProfiles();
  return profiles.map((p) => p.toJSON());
});

ipcMain.handle('profiles:get', async (event, id: string) => {
  const profile = profileStore.getProfile(id);
  return profile ? profile.toJSON() : null;
});

ipcMain.handle('profiles:create', async (event, data: { name: string; gameVersion: string; settings?: ProfileSettings }) => {
  const settings = data.settings || Profile.getDefaults();
  const profile = new Profile(data.name, data.gameVersion, settings);
  profileStore.createProfile(profile);
  return profile.toJSON();
});

ipcMain.handle('profiles:update', async (event, id: string, updates: any) => {
  const profile = profileStore.updateProfile(id, updates);
  return profile ? profile.toJSON() : null;
});

ipcMain.handle('profiles:delete', async (event, id: string) => {
  return profileStore.deleteProfile(id);
});

ipcMain.handle('profiles:duplicate', async (event, id: string, newName: string) => {
  const profile = profileStore.duplicateProfile(id, newName);
  return profile ? profile.toJSON() : null;
});

ipcMain.handle('profiles:setDefault', async (event, id: string) => {
  return profileStore.setDefaultProfile(id);
});

ipcMain.handle('profiles:getDefault', async () => {
  const profile = profileStore.getDefaultProfile();
  return profile ? profile.toJSON() : null;
});

ipcMain.handle('skin:upload', async (event, profileId: string, skinFilePath: string) => {
  return await skinManager.uploadSkin(profileId, skinFilePath);
});

ipcMain.handle('skin:delete', async (event, profileId: string) => {
  return skinManager.deleteSkin(profileId);
});

ipcMain.handle('skin:getPath', async (event, profileId: string) => {
  return skinManager.getSkinPath(profileId);
});

ipcMain.handle('skin:getPreviewPath', async (event, profileId: string) => {
  return skinManager.getPreviewPath(profileId);
});

ipcMain.handle('skin:validate', async (event, filePath: string) => {
  return skinManager.validateSkinFile(filePath);
});

ipcMain.handle('launch:minecraft', async (event, profileId: string) => {
  const profile = profileStore.getProfile(profileId);
  if (!profile) {
    return { success: false, error: 'Profile not found' };
  }

  const launchConfig = {
    profileId: profile.id,
    name: profile.name,
    gameVersion: profile.gameVersion,
    settings: profile.settings,
    skinPath: skinManager.getSkinPath(profileId),
  };

  return { success: true, config: launchConfig };
});
