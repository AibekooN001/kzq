import { app, BrowserWindow } from 'electron';
import { createMainWindow } from './window';
import { registerIpcHandlers } from './ipc-handlers';
import { appConfig } from './config';

function handleAppReady() {
  registerIpcHandlers();
  createMainWindow();
}

function handleAllWindowsClosed() {
  if (process.platform !== 'darwin') {
    app.quit();
  }
}

function handleActivate() {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
}

app.whenReady().then(handleAppReady);
app.on('window-all-closed', handleAllWindowsClosed);
app.on('activate', handleActivate);

if (appConfig.isDevelopment) {
  app.on('ready', () => {
    console.log('App is running in development mode');
    console.log('Electron version:', process.versions.electron);
    console.log('Node version:', process.versions.node);
    console.log('Chrome version:', process.versions.chrome);
  });
}
