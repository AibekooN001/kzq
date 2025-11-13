import React, { useState, useMemo } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Loader } from '@/components'
import { useVersionStore } from '@/stores/index'
import { Download, Search, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Version } from '@/types'

const VersionsPage: React.FC = () => {
  const { versions, loading } = useVersionStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [showDownloadedOnly, setShowDownloadedOnly] = useState(false)

  const filteredVersions = useMemo(() => {
    let filtered = versions

    if (searchQuery) {
      filtered = filtered.filter((version: Version) =>
        version.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter((version: Version) => version.type === selectedType)
    }

    if (showDownloadedOnly) {
      filtered = filtered.filter((version: Version) => version.downloaded)
    }

    return filtered.sort((a: Version, b: Version) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())
  }, [versions, searchQuery, selectedType, showDownloadedOnly])

  const versionTypes = useMemo(() => {
    const types = new Set(versions.map((v: Version) => v.type))
    return Array.from(types)
  }, [versions])

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            Minecraft Versions
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Browse and download Minecraft versions
          </p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Refresh List
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <Input
                placeholder="Search versions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<Search className="h-4 w-4" />}
              />
            </div>

            {/* Type Filter */}
            <div className="flex gap-2">
              <Button
                variant={selectedType === 'all' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSelectedType('all')}
              >
                All
              </Button>
              {versionTypes.map((type: string) => (
                <Button
                  key={type}
                  variant={selectedType === type ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedType(type)}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </div>

            {/* Downloaded Filter */}
            <Button
              variant={showDownloadedOnly ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setShowDownloadedOnly(!showDownloadedOnly)}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Downloaded Only
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Versions List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Available Versions ({filteredVersions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredVersions.length > 0 ? (
            <div className="space-y-2">
              {filteredVersions.map((version: Version) => (
                <VersionItem key={version.id} version={version} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-secondary-600 dark:text-secondary-400">
                No versions found matching your criteria
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

interface VersionItemProps {
  version: Version
}

const VersionItem: React.FC<VersionItemProps> = ({ version }) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'release':
        return 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400'
      case 'snapshot':
        return 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400'
      case 'beta':
        return 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400'
      case 'alpha':
        return 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-400'
      default:
        return 'bg-secondary-100 text-secondary-800 dark:bg-secondary-900/30 dark:text-secondary-400'
    }
  }

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
      <div className="flex items-center space-x-4">
        <div className="flex-shrink-0">
          {version.downloaded ? (
            <CheckCircle className="h-6 w-6 text-success-500" />
          ) : (
            <Download className="h-6 w-6 text-secondary-400" />
          )}
        </div>
        <div>
          <h3 className="font-medium text-secondary-900 dark:text-white">
            {version.name}
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(version.type)}`}>
              {version.type}
            </span>
            <span className="text-sm text-secondary-600 dark:text-secondary-400">
              Released {formatDistanceToNow(new Date(version.releaseDate), { addSuffix: true })}
            </span>
            {version.size && (
              <span className="text-sm text-secondary-600 dark:text-secondary-400">
                • {(version.size / 1024 / 1024).toFixed(1)} MB
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        {version.downloaded ? (
          <Button>
            Play
          </Button>
        ) : (
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        )}
      </div>
    </div>
  )
}

export default VersionsPage