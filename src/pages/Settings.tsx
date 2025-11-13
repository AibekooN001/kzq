import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components'
import { useAppStore, useNotifications } from '@/stores/index'
import { Save, Folder, Monitor, Moon, Sun } from 'lucide-react'

const SettingsPage: React.FC = () => {
  const { settings, updateSettings, setDarkMode } = useAppStore()
  const { addNotification } = useNotifications()

  const handleSaveSettings = () => {
    addNotification({
      type: 'success',
      title: 'Settings Saved',
      message: 'Your settings have been saved successfully',
    })
  }

  const handleBrowseDownloads = () => {
    // In a real app, this would open a folder picker
    addNotification({
      type: 'info',
      title: 'Folder Picker',
      message: 'Folder picker would open here',
    })
  }

  const handleBrowseJava = () => {
    // In a real app, this would open a file picker
    addNotification({
      type: 'info',
      title: 'File Picker',
      message: 'Java executable picker would open here',
    })
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            Settings
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Configure your launcher preferences
          </p>
        </div>
        <Button onClick={handleSaveSettings}>
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle>General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value })}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-secondary-600 dark:bg-secondary-900 dark:text-white"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="ja">日本語</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Theme
              </label>
              <div className="flex space-x-2">
                <Button
                  variant={settings.theme === 'light' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => {
                    updateSettings({ theme: 'light' })
                    setDarkMode(false)
                  }}
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
                <Button
                  variant={settings.theme === 'dark' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => {
                    updateSettings({ theme: 'dark' })
                    setDarkMode(true)
                  }}
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={settings.theme === 'system' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => updateSettings({ theme: 'system' })}
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  System
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.minimizeToTray}
                  onChange={(e) => updateSettings({ minimizeToTray: e.target.checked })}
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 dark:text-secondary-300">
                  Minimize to system tray
                </span>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.startMinimized}
                  onChange={(e) => updateSettings({ startMinimized: e.target.checked })}
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 dark:text-secondary-300">
                  Start minimized
                </span>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.checkForUpdates}
                  onChange={(e) => updateSettings({ checkForUpdates: e.target.checked })}
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 dark:text-secondary-300">
                  Check for updates automatically
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Download Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Downloads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Download Path
              </label>
              <div className="flex space-x-2">
                <Input
                  value={settings.downloadPath}
                  onChange={(e) => updateSettings({ downloadPath: e.target.value })}
                  placeholder="Path to download directory"
                  className="flex-1"
                />
                <Button variant="outline" onClick={handleBrowseDownloads}>
                  <Folder className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Java Path
              </label>
              <div className="flex space-x-2">
                <Input
                  value={settings.javaPath || ''}
                  onChange={(e) => updateSettings({ javaPath: e.target.value })}
                  placeholder="Path to Java executable"
                  className="flex-1"
                />
                <Button variant="outline" onClick={handleBrowseJava}>
                  <Folder className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Concurrent Downloads
              </label>
              <select
                value={settings.concurrentDownloads}
                onChange={(e) => updateSettings({ concurrentDownloads: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-secondary-600 dark:bg-secondary-900 dark:text-white"
              >
                <option value={1}>1 download</option>
                <option value={2}>2 downloads</option>
                <option value={3}>3 downloads</option>
                <option value={5}>5 downloads</option>
                <option value={10}>10 downloads</option>
              </select>
            </div>

            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.autoDownloadUpdates}
                  onChange={(e) => updateSettings({ autoDownloadUpdates: e.target.checked })}
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 dark:text-secondary-300">
                  Auto-download updates
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Performance Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                Default Memory Allocation
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-3">
                Set the default memory allocation for new profiles
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Set default memory to 2GB
                    addNotification({
                      type: 'info',
                      title: 'Default Memory Updated',
                      message: 'New profiles will use 2GB RAM by default',
                    })
                  }}
                >
                  2GB
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Set default memory to 4GB
                    addNotification({
                      type: 'info',
                      title: 'Default Memory Updated',
                      message: 'New profiles will use 4GB RAM by default',
                    })
                  }}
                >
                  4GB
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Set default memory to 8GB
                    addNotification({
                      type: 'info',
                      title: 'Default Memory Updated',
                      message: 'New profiles will use 8GB RAM by default',
                    })
                  }}
                >
                  8GB
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Set default memory to 16GB
                    addNotification({
                      type: 'info',
                      title: 'Default Memory Updated',
                      message: 'New profiles will use 16GB RAM by default',
                    })
                  }}
                >
                  16GB
                </Button>
              </div>
            </div>

            <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                JVM Optimization
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-3">
                Optimize Java Virtual Machine settings for better performance
              </p>
              <Button variant="outline" size="sm">
                Configure JVM Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Network Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Network</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                Connection Settings
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-3">
                Configure network and proxy settings
              </p>
              <div className="space-y-3">
                <Button variant="outline" size="sm" className="w-full">
                  Configure Proxy
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  Test Connection
                </Button>
              </div>
            </div>

            <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                Bandwidth Settings
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-3">
                Limit download speed to prevent network congestion
              </p>
              <Button variant="outline" size="sm" className="w-full">
                Set Bandwidth Limit
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default SettingsPage