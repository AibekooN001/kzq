import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Version, Profile } from '@/types'

interface VersionStore {
  versions: Version[]
  profiles: Profile[]
  selectedProfile: Profile | null
  loading: boolean
  error: string | null
  
  // Version actions
  setVersions: (versions: Version[]) => void
  addVersion: (version: Version) => void
  updateVersion: (id: string, updates: Partial<Version>) => void
  
  // Profile actions
  setProfiles: (profiles: Profile[]) => void
  addProfile: (profile: Profile) => void
  updateProfile: (id: string, updates: Partial<Profile>) => void
  removeProfile: (id: string) => void
  selectProfile: (profile: Profile | null) => void
  
  // Computed
  getRecentVersions: (limit?: number) => Version[]
  getRecentProfiles: (limit?: number) => Profile[]
}

export const useVersionStore = create<VersionStore>()(
  persist(
    (set, get) => ({
      versions: [],
      profiles: [],
      selectedProfile: null,
      loading: false,
      error: null,

      setVersions: (versions) => set({ versions }),
      
      addVersion: (version) =>
        set((state) => ({
          versions: [...state.versions, version],
        })),

      updateVersion: (id, updates) =>
        set((state) => ({
          versions: state.versions.map((version) =>
            version.id === id ? { ...version, ...updates } : version
          ),
        })),

      setProfiles: (profiles) => set({ profiles }),
      
      addProfile: (profile) =>
        set((state) => ({
          profiles: [...state.profiles, profile],
        })),

      updateProfile: (id, updates) =>
        set((state) => ({
          profiles: state.profiles.map((profile) =>
            profile.id === id ? { ...profile, ...updates } : profile
          ),
          selectedProfile:
            state.selectedProfile?.id === id
              ? { ...state.selectedProfile, ...updates }
              : state.selectedProfile,
        })),

      removeProfile: (id) =>
        set((state) => ({
          profiles: state.profiles.filter((profile) => profile.id !== id),
          selectedProfile:
            state.selectedProfile?.id === id ? null : state.selectedProfile,
        })),

      selectProfile: (profile) => set({ selectedProfile: profile }),

      getRecentVersions: (limit = 5) => {
        return get()
          .versions
          .filter(v => v.downloaded)
          .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())
          .slice(0, limit)
      },

      getRecentProfiles: (limit = 5) => {
        return get()
          .profiles
          .filter(p => p.lastPlayed)
          .sort((a, b) => new Date(b.lastPlayed!).getTime() - new Date(a.lastPlayed!).getTime())
          .slice(0, limit)
      },
    }),
    {
      name: 'orda-version-store',
      partialize: (state) => ({
        versions: state.versions,
        profiles: state.profiles,
        selectedProfile: state.selectedProfile,
      }),
    }
  )
)