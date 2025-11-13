import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button, Loader } from '@/components'
import { useVersionStore, useDownloadStore } from '@/stores/index'
import { Play, Download, Clock, TrendingUp } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const Dashboard: React.FC = () => {
  const { getRecentVersions, getRecentProfiles } = useVersionStore()
  const { activeDownloads, getTotalProgress } = useDownloadStore()
  
  const recentVersions = getRecentVersions(3)
  const recentProfiles = getRecentProfiles(3)
  const totalProgress = getTotalProgress()

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Welcome back! Here's what's happening with your Minecraft experience.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Browse Versions
          </Button>
          <Button>
            <Play className="h-4 w-4 mr-2" />
            Quick Play
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                <TrendingUp className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Versions Installed
                </p>
                <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                  {recentVersions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-success-100 rounded-lg p-3">
                <Play className="h-6 w-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Profiles Created
                </p>
                <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                  {recentProfiles.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-warning-100 rounded-lg p-3">
                <Download className="h-6 w-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Active Downloads
                </p>
                <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                  {activeDownloads.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-secondary-100 rounded-lg p-3">
                <Clock className="h-6 w-6 text-secondary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                  Last Played
                </p>
                <p className="text-sm font-bold text-secondary-900 dark:text-white">
                  {recentProfiles[0]?.lastPlayed 
                    ? formatDistanceToNow(new Date(recentProfiles[0].lastPlayed), { addSuffix: true })
                    : 'Never'
                  }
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
            <CardTitle className="flex items-center">
              <Download className="h-5 w-5 mr-2" />
              Active Downloads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeDownloads.map((download) => (
                <div key={download.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-secondary-900 dark:text-white">
                      {download.versionName}
                    </span>
                    <span className="text-sm text-secondary-600 dark:text-secondary-400">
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
                      {download.speed} MB/s
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Versions and Profiles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Versions</CardTitle>
          </CardHeader>
          <CardContent>
            {recentVersions.length > 0 ? (
              <div className="space-y-3">
                {recentVersions.map((version) => (
                  <div key={version.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary-50 dark:bg-secondary-800">
                    <div>
                      <p className="font-medium text-secondary-900 dark:text-white">
                        {version.name}
                      </p>
                      <p className="text-sm text-secondary-600 dark:text-secondary-400">
                        {version.type} • {formatDistanceToNow(new Date(version.releaseDate), { addSuffix: true })}
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      Play
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-secondary-600 dark:text-secondary-400 text-center py-4">
                No versions installed yet
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Profiles</CardTitle>
          </CardHeader>
          <CardContent>
            {recentProfiles.length > 0 ? (
              <div className="space-y-3">
                {recentProfiles.map((profile) => (
                  <div key={profile.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary-50 dark:bg-secondary-800">
                    <div>
                      <p className="font-medium text-secondary-900 dark:text-white">
                        {profile.name}
                      </p>
                      <p className="text-sm text-secondary-600 dark:text-secondary-400">
                        {profile.versionName} • Last played {profile.lastPlayed 
                          ? formatDistanceToNow(new Date(profile.lastPlayed), { addSuffix: true })
                          : 'never'
                        }
                      </p>
                    </div>
                    <Button size="sm">
                      Play
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-secondary-600 dark:text-secondary-400 text-center py-4">
                No profiles created yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard