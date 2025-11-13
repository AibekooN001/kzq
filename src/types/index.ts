export interface DownloadItem {
  id: string
  versionId: string
  versionName: string
  status: 'pending' | 'downloading' | 'completed' | 'failed' | 'paused'
  progress: number
  speed?: number
  size?: number
  downloadedSize?: number
  startTime?: Date
  endTime?: Date
  error?: string
}

export interface Version {
  id: string
  name: string
  type: 'release' | 'snapshot' | 'beta' | 'alpha'
  releaseDate: string
  url?: string
  downloaded: boolean
  size?: number
  dependencies?: string[]
}

export interface Profile {
  id: string
  name: string
  versionId: string
  versionName: string
  icon?: string
  lastPlayed?: Date
  playTime?: number
  javaPath?: string
  jvmArgs?: string[]
  gameDir?: string
  allocatedMemory?: number
  created: Date
  modified: Date
}

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  timestamp: Date
  read: boolean
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  language: string
  downloadPath: string
  javaPath?: string
  concurrentDownloads: number
  autoDownloadUpdates: boolean
  minimizeToTray: boolean
  startMinimized: boolean
  checkForUpdates: boolean
}

export interface AppState {
  loading: boolean
  error: string | null
  offline: boolean
  sidebarCollapsed: boolean
  currentPage: string
}