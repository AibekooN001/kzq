import { create } from 'zustand'
import { DownloadItem } from '@/types'

interface DownloadStore {
  downloads: DownloadItem[]
  activeDownloads: DownloadItem[]
  completedDownloads: DownloadItem[]
  
  addDownload: (download: Omit<DownloadItem, 'id'>) => void
  updateDownload: (id: string, updates: Partial<DownloadItem>) => void
  removeDownload: (id: string) => void
  clearCompleted: () => void
  
  // Actions
  pauseDownload: (id: string) => void
  resumeDownload: (id: string) => void
  cancelDownload: (id: string) => void
  
  // Computed
  getTotalProgress: () => number
  getActiveCount: () => number
}

export const useDownloadStore = create<DownloadStore>((set, get) => ({
  downloads: [],
  
  get activeDownloads() {
    return get().downloads.filter(d => d.status === 'downloading')
  },
  
  get completedDownloads() {
    return get().downloads.filter(d => d.status === 'completed')
  },

  addDownload: (download) => {
    const newDownload: DownloadItem = {
      ...download,
      id: `download-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }
    set((state) => ({
      downloads: [...state.downloads, newDownload],
    }))
  },

  updateDownload: (id, updates) => {
    set((state) => ({
      downloads: state.downloads.map((download) =>
        download.id === id ? { ...download, ...updates } : download
      ),
    }))
  },

  removeDownload: (id) => {
    set((state) => ({
      downloads: state.downloads.filter((download) => download.id !== id),
    }))
  },

  clearCompleted: () => {
    set((state) => ({
      downloads: state.downloads.filter((download) => download.status !== 'completed'),
    }))
  },

  pauseDownload: (id) => {
    get().updateDownload(id, { status: 'paused' })
  },

  resumeDownload: (id) => {
    get().updateDownload(id, { status: 'downloading' })
  },

  cancelDownload: (id) => {
    get().removeDownload(id)
  },

  getTotalProgress: () => {
    const activeDownloads = get().activeDownloads
    if (activeDownloads.length === 0) return 0
    return activeDownloads.reduce((sum, download) => sum + download.progress, 0) / activeDownloads.length
  },

  getActiveCount: () => {
    return get().activeDownloads.length
  },
}))