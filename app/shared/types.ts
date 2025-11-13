export interface AppConfig {
  appName: string;
  version: string;
  isDevelopment: boolean;
  isProduction: boolean;
}

export interface IpcResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export enum IpcChannel {
  GET_APP_VERSION = 'app:get-version',
  GET_APP_PATH = 'app:get-path',
  OPEN_EXTERNAL = 'app:open-external',
  MINIMIZE_WINDOW = 'window:minimize',
  MAXIMIZE_WINDOW = 'window:maximize',
  CLOSE_WINDOW = 'window:close',
}
