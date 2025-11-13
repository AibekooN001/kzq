import { app } from 'electron';
import path from 'path';
import { AppConfig } from '../shared/types';
import { isDevelopment, isProduction } from '../shared/constants';

export const appConfig: AppConfig = {
  appName: app.getName(),
  version: app.getVersion(),
  isDevelopment,
  isProduction,
};

export const getPreloadPath = (): string => {
  if (isDevelopment) {
    return path.join(__dirname, '../preload/index.js');
  }
  return path.join(__dirname, '../preload/index.js');
};

export const getRendererPath = (): string => {
  if (isDevelopment) {
    return 'http://localhost:5173';
  }
  return path.join(__dirname, '../renderer/index.html');
};
