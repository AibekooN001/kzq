import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Initialize stores with sample data
import { useVersionStore, useDownloadStore } from '@/stores'

// Add sample versions
const sampleVersions = [
  {
    id: '1.20.1',
    name: 'Minecraft 1.20.1',
    type: 'release' as const,
    releaseDate: '2023-06-12',
    downloaded: true,
    size: 32456789,
  },
  {
    id: '1.20.2',
    name: 'Minecraft 1.20.2',
    type: 'release' as const,
    releaseDate: '2023-09-21',
    downloaded: true,
    size: 32789012,
  },
  {
    id: '23w42a',
    name: 'Minecraft 23w42a',
    type: 'snapshot' as const,
    releaseDate: '2023-10-18',
    downloaded: false,
    size: 31234567,
  },
  {
    id: '1.19.4',
    name: 'Minecraft 1.19.4',
    type: 'release' as const,
    releaseDate: '2023-03-14',
    downloaded: true,
    size: 31567890,
  },
]

// Add sample profiles
const sampleProfiles = [
  {
    id: 'profile-1',
    name: 'Survival World',
    versionId: '1.20.1',
    versionName: 'Minecraft 1.20.1',
    lastPlayed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    playTime: 120, // 2 hours
    allocatedMemory: 2048,
    created: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    modified: new Date(),
  },
  {
    id: 'profile-2',
    name: 'Creative Building',
    versionId: '1.20.2',
    versionName: 'Minecraft 1.20.2',
    lastPlayed: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    playTime: 45, // 45 minutes
    allocatedMemory: 4096,
    created: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
    modified: new Date(),
  },
]

// Add sample downloads
const sampleDownloads = [
  {
    id: 'download-1',
    versionId: '23w42a',
    versionName: 'Minecraft 23w42a',
    status: 'downloading' as const,
    progress: 65,
    speed: 2.5 * 1024 * 1024, // 2.5 MB/s in bytes
    size: 31234567,
    downloadedSize: 20302468,
    startTime: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
  },
  {
    id: 'download-2',
    versionId: '1.19.3',
    versionName: 'Minecraft 1.19.3',
    status: 'completed' as const,
    progress: 100,
    size: 30890123,
    downloadedSize: 30890123,
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    endTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
  },
  {
    id: 'download-3',
    versionId: '1.18.2',
    versionName: 'Minecraft 1.18.2',
    status: 'failed' as const,
    progress: 25,
    size: 29567890,
    downloadedSize: 7391972,
    startTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    error: 'Network connection lost',
  },
]

// Initialize stores with sample data
setTimeout(() => {
  const versionStore = useVersionStore.getState()
  const downloadStore = useDownloadStore.getState()

  versionStore.setVersions(sampleVersions)
  versionStore.setProfiles(sampleProfiles)

  sampleDownloads.forEach(download => {
    downloadStore.addDownload(download)
  })
}, 100)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)