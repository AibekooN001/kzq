import { BrowserWindow } from 'electron';
import { WINDOW_CONFIG } from '../shared/constants';
import { getPreloadPath, getRendererPath, appConfig } from './config';

export function createMainWindow(): BrowserWindow {
  const preloadPath = getPreloadPath();
  const rendererPath = getRendererPath();

  const mainWindow = new BrowserWindow({
    width: WINDOW_CONFIG.DEFAULT_WIDTH,
    height: WINDOW_CONFIG.DEFAULT_HEIGHT,
    minWidth: WINDOW_CONFIG.MIN_WIDTH,
    minHeight: WINDOW_CONFIG.MIN_HEIGHT,
    title: 'ORDA Minecraft Launcher',
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
    show: false,
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (appConfig.isDevelopment) {
      mainWindow.webContents.openDevTools();
    }
  });

  if (appConfig.isDevelopment) {
    mainWindow.loadURL(rendererPath);
  } else {
    mainWindow.loadFile(rendererPath);
  }

  return mainWindow;
}
