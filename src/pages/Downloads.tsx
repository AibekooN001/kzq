import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button, Loader } from '@/components'
import { useDownloadStore, useNotifications } from '@/stores/index'
import { Download, Pause, Play, X, Trash2, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { DownloadItem } from '@/types'

const DownloadsPage: React.FC = () => {
  const { downloads, pauseDownload, resumeDownload, cancelDownload, clearCompleted } = useDownloadStore()
  const { addNotification } = useNotifications()
  const [selectedDownloads, setSelectedDownloads] = useState<Set<string>>(new Set())

  const activeDownloads = downloads.filter(d => d.status === 'downloading' || d.status === 'paused')
  const completedDownloads = downloads.filter(d => d.status === 'completed')
  const failedDownloads = downloads.filter(d => d.status === 'failed')

  const handlePause = (id: string) => {
    pauseDownload(id)
    addNotification({
      type: 'info',
      title: 'Download Paused',
      message: 'The download has been paused',
    })
  }

  const handleResume = (id: string) => {
    resumeDownload(id)
    addNotification({
      type: 'info',
      title: 'Download Resumed',
      message: 'The download has been resumed',
    })
  }

  const handleCancel = (id: string) => {
    const download = downloads.find(d => d.id === id)
    cancelDownload(id)
    addNotification({
      type: 'warning',
      title: 'Download Cancelled',
      message: `${download?.versionName} download has been cancelled`,
    })
  }

  const handleClearCompleted = () => {
    clearCompleted()
    addNotification({
      type: 'success',
      title: 'Completed Downloads Cleared',
      message: 'All completed downloads have been removed',
    })
  }

  const formatSpeed = (bytesPerSecond?: number) => {
    if (!bytesPerSecond) return '0 KB/s'
    const mbps = bytesPerSecond / 1024 / 1024
    return `${mbps.toFixed(1)} MB/s`
  }

  const formatSize = (bytes?: number) => {
    if (!bytes) return '0 MB'
    const mb = bytes / 1024 / 1024
    return `${mb.toFixed(1)} MB`
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            Downloads
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Manage your Minecraft version downloads
          </p>
        </div>
        <div className="flex space-x-3">
          {completedDownloads.length > 0 && (
            <Button variant="outline" onClick={handleClearCompleted}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Completed
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-primary-100 rounded-lg p-2">
                <Download className="h-5 w-5 text-primary-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Active
                </p>
                <p className="text-lg font-bold text-secondary-900 dark:text-white">
                  {activeDownloads.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-success-100 rounded-lg p-2">
                <CheckCircle className="h-5 w-5 text-success-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Completed
                </p>
                <p className="text-lg font-bold text-secondary-900 dark:text-white">
                  {completedDownloads.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-error-100 rounded-lg p-2">
                <AlertCircle className="h-5 w-5 text-error-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Failed
                </p>
                <p className="text-lg font-bold text-secondary-900 dark:text-white">
                  {failedDownloads.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-secondary-100 rounded-lg p-2">
                <Clock className="h-5 w-5 text-secondary-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Total
                </p>
                <p className="text-lg font-bold text-secondary-900 dark:text-white">
                  {downloads.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Downloads */}
      {activeDownloads.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Downloads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeDownloads.map((download) => (
                <DownloadItem
                  key={download.id}
                  download={download}
                  onPause={() => handlePause(download.id)}
                  onResume={() => handleResume(download.id)}
                  onCancel={() => handleCancel(download.id)}
                  formatSpeed={formatSpeed}
                  formatSize={formatSize}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Completed Downloads */}
      {completedDownloads.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Completed Downloads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {completedDownloads.map((download) => (
                <DownloadItem
                  key={download.id}
                  download={download}
                  onPause={() => {}}
                  onResume={() => {}}
                  onCancel={() => handleCancel(download.id)}
                  formatSpeed={formatSpeed}
                  formatSize={formatSize}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Failed Downloads */}
      {failedDownloads.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Failed Downloads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {failedDownloads.map((download) => (
                <DownloadItem
                  key={download.id}
                  download={download}
                  onPause={() => {}}
                  onResume={() => {}}
                  onCancel={() => handleCancel(download.id)}
                  formatSpeed={formatSpeed}
                  formatSize={formatSize}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {downloads.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Download className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">
              No downloads yet
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400">
              Start by downloading a Minecraft version from the Versions page
            </p>
            <Button className="mt-4">
              Browse Versions
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface DownloadItemProps {
  download: DownloadItem
  onPause: () => void
  onResume: () => void
  onCancel: () => void
  formatSpeed: (bytesPerSecond?: number) => string
  formatSize: (bytes?: number) => string
}

const DownloadItem: React.FC<DownloadItemProps> = ({
  download,
  onPause,
  onResume,
  onCancel,
  formatSpeed,
  formatSize,
}) => {
  const getStatusIcon = () => {
    switch (download.status) {
      case 'downloading':
        return <Loader size="sm" />
      case 'paused':
        return <Pause className="h-4 w-4 text-warning-500" />
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-success-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-error-500" />
      default:
        return <Clock className="h-4 w-4 text-secondary-500" />
    }
  }

  const getStatusColor = () => {
    switch (download.status) {
      case 'downloading':
        return 'text-primary-600'
      case 'paused':
        return 'text-warning-600'
      case 'completed':
        return 'text-success-600'
      case 'failed':
        return 'text-error-600'
      default:
        return 'text-secondary-600'
    }
  }

  return (
    <div className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          {getStatusIcon()}
          <div>
            <h4 className="font-medium text-secondary-900 dark:text-white">
              {download.versionName}
            </h4>
            <div className="flex items-center space-x-2 text-sm text-secondary-600 dark:text-secondary-400">
              <span className={getStatusColor()}>
                {download.status.charAt(0).toUpperCase() + download.status.slice(1)}
              </span>
              <span>•</span>
              <span>Started {download.startTime ? formatDistanceToNow(new Date(download.startTime), { addSuffix: true }) : 'Unknown'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {download.status === 'downloading' && (
            <Button variant="outline" size="sm" onClick={onPause}>
              <Pause className="h-4 w-4" />
            </Button>
          )}
          {download.status === 'paused' && (
            <Button variant="outline" size="sm" onClick={onResume}>
              <Play className="h-4 w-4" />
            </Button>
          )}
          {(download.status === 'failed' || download.status === 'completed') && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          )}
          {(download.status === 'downloading' || download.status === 'paused') && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {download.status === 'downloading' || download.status === 'paused' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-secondary-600 dark:text-secondary-400">
              {formatSize(download.downloadedSize)} / {formatSize(download.size)}
            </span>
            <span className="text-secondary-600 dark:text-secondary-400">
              {download.progress}%
            </span>
          </div>
          <div className="w-full bg-secondary-200 rounded-full h-2 dark:bg-secondary-700">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${download.progress}%` }}
            />
          </div>
          {download.speed && (
            <p className="text-xs text-secondary-500 dark:text-secondary-400">
              {formatSpeed(download.speed)}
            </p>
          )}
        </div>
      ) : download.status === 'completed' ? (
        <div className="text-sm text-secondary-600 dark:text-secondary-400">
          Completed {download.endTime ? formatDistanceToNow(new Date(download.endTime), { addSuffix: true }) : 'recently'}
        </div>
      ) : download.status === 'failed' ? (
        <div className="text-sm text-error-600 dark:text-error-400">
          {download.error || 'Download failed'}
        </div>
      ) : null}
    </div>
  )
}

export default DownloadsPage