import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AppSettings } from '@/types'

interface AppStore {
  // Settings
  settings: AppSettings
  updateSettings: (settings: Partial<AppSettings>) => void
  
  // UI State
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  darkMode: boolean
  setDarkMode: (darkMode: boolean) => void
  
  // Global state
  loading: boolean
  setLoading: (loading: boolean) => void
  error: string | null
  setError: (error: string | null) => void
  offline: boolean
  setOffline: (offline: boolean) => void
}

const defaultSettings: AppSettings = {
  theme: 'system',
  language: 'en',
  downloadPath: '',
  concurrentDownloads: 3,
  autoDownloadUpdates: true,
  minimizeToTray: false,
  startMinimized: false,
  checkForUpdates: true,
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Settings
      settings: defaultSettings,
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      // UI State
      sidebarCollapsed: false,
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      darkMode: false,
      setDarkMode: (darkMode) => set({ darkMode }),

      // Global state
      loading: false,
      setLoading: (loading) => set({ loading }),
      error: null,
      setError: (error) => set({ error }),
      offline: false,
      setOffline: (offline) => set({ offline }),
    }),
    {
      name: 'orda-app-store',
      partialize: (state) => ({
        settings: state.settings,
        sidebarCollapsed: state.sidebarCollapsed,
        darkMode: state.darkMode,
      }),
    }
  )
)