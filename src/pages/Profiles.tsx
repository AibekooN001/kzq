import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components'
import { useVersionStore, useNotifications } from '@/stores/index'
import { Plus, Play, Edit, Trash2, Copy, Settings } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Profile } from '@/types'

const ProfilesPage: React.FC = () => {
  const { profiles, addProfile, updateProfile, removeProfile, versions } = useVersionStore()
  const { addNotification } = useNotifications()
  const [isCreatingProfile, setIsCreatingProfile] = useState(false)
  const [editingProfile, setEditingProfile] = useState<string | null>(null)

  const handleCreateProfile = () => {
    setIsCreatingProfile(true)
  }

  const handleEditProfile = (profileId: string) => {
    setEditingProfile(profileId)
  }

  const handleDeleteProfile = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId)
    removeProfile(profileId)
    addNotification({
      type: 'warning',
      title: 'Profile Deleted',
      message: `${profile?.name} has been deleted`,
    })
  }

  const handleDuplicateProfile = (profile: Profile) => {
    const newProfile: Omit<Profile, 'id' | 'created' | 'modified'> = {
      ...profile,
      name: `${profile.name} (Copy)`,
      lastPlayed: undefined,
    }
    addProfile({
      ...newProfile,
      id: `profile-${Date.now()}`,
      created: new Date(),
      modified: new Date(),
    })
    addNotification({
      type: 'success',
      title: 'Profile Duplicated',
      message: `${profile.name} has been duplicated`,
    })
  }

  const formatPlayTime = (minutes?: number) => {
    if (!minutes) return '0h 0m'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            Profiles
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Manage your Minecraft profiles and configurations
          </p>
        </div>
        <Button onClick={handleCreateProfile}>
          <Plus className="h-4 w-4 mr-2" />
          Create Profile
        </Button>
      </div>

      {/* Profiles Grid */}
      {profiles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              onEdit={() => handleEditProfile(profile.id)}
              onDelete={() => handleDeleteProfile(profile.id)}
              onDuplicate={() => handleDuplicateProfile(profile)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Settings className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">
              No profiles yet
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400 mb-4">
              Create your first profile to start playing Minecraft
            </p>
            <Button onClick={handleCreateProfile}>
              <Plus className="h-4 w-4 mr-2" />
              Create Profile
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Profile Modal */}
      {(isCreatingProfile || editingProfile) && (
        <ProfileModal
          profile={editingProfile ? profiles.find((p: Profile) => p.id === editingProfile) : undefined}
          onClose={() => {
            setIsCreatingProfile(false)
            setEditingProfile(null)
          }}
          onSave={(profileData) => {
            if (editingProfile) {
              updateProfile(editingProfile, profileData)
              addNotification({
                type: 'success',
                title: 'Profile Updated',
                message: 'Profile has been updated successfully',
              })
            } else {
              addProfile({
                ...profileData,
                id: `profile-${Date.now()}`,
                created: new Date(),
                modified: new Date(),
              })
              addNotification({
                type: 'success',
                title: 'Profile Created',
                message: 'Profile has been created successfully',
              })
            }
            setIsCreatingProfile(false)
            setEditingProfile(null)
          }}
        />
      )}
    </div>
  )
}

interface ProfileCardProps {
  profile: Profile
  onPlay: () => void
  onEdit: () => void
  onDelete: () => void
  onDuplicate: () => void
}

const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  onEdit,
  onDelete,
  onDuplicate,
}) => {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Settings className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-secondary-900 dark:text-white">
                {profile.name}
              </h3>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                {profile.versionName}
              </p>
            </div>
          </div>
          <div className="flex space-x-1">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDuplicate}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {profile.lastPlayed && (
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600 dark:text-secondary-400">Last played</span>
              <span className="text-secondary-900 dark:text-white">
                {formatDistanceToNow(new Date(profile.lastPlayed), { addSuffix: true })}
              </span>
            </div>
          )}
          {profile.playTime && (
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600 dark:text-secondary-400">Play time</span>
              <span className="text-secondary-900 dark:text-white">
                {Math.floor(profile.playTime / 60)}h {profile.playTime % 60}m
              </span>
            </div>
          )}
          {profile.allocatedMemory && (
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600 dark:text-secondary-400">Memory</span>
              <span className="text-secondary-900 dark:text-white">
                {profile.allocatedMemory}MB
              </span>
            </div>
          )}
        </div>

        <Button 
          className="w-full"
          onClick={() => {
            // Handle play action
          }}
        >
          <Play className="h-4 w-4 mr-2" />
          Play
        </Button>
      </CardContent>
    </Card>
  )
}

interface ProfileModalProps {
  profile?: Profile
  onClose: () => void
  onSave: (profile: Omit<Profile, 'id' | 'created' | 'modified'>) => void
}

const ProfileModal: React.FC<ProfileModalProps> = ({ profile, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    versionId: profile?.versionId || '',
    versionName: profile?.versionName || '',
    javaPath: profile?.javaPath || '',
    jvmArgs: profile?.jvmArgs?.join(' ') || '',
    gameDir: profile?.gameDir || '',
    allocatedMemory: profile?.allocatedMemory?.toString() || '2048',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    onSave({
      ...formData,
      allocatedMemory: parseInt(formData.allocatedMemory) || 2048,
      jvmArgs: formData.jvmArgs ? formData.jvmArgs.split(' ').filter(arg => arg.length > 0) : [],
      lastPlayed: profile?.lastPlayed,
      playTime: profile?.playTime,
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>
            {profile ? 'Edit Profile' : 'Create Profile'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Profile Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Minecraft Version"
              value={formData.versionName}
              onChange={(e) => setFormData({ ...formData, versionName: e.target.value })}
              placeholder="e.g., 1.20.1"
              required
            />
            <Input
              label="Java Path (Optional)"
              value={formData.javaPath}
              onChange={(e) => setFormData({ ...formData, javaPath: e.target.value })}
              placeholder="Path to Java executable"
            />
            <Input
              label="Game Directory (Optional)"
              value={formData.gameDir}
              onChange={(e) => setFormData({ ...formData, gameDir: e.target.value })}
              placeholder="Custom game directory path"
            />
            <Input
              label="Allocated Memory (MB)"
              type="number"
              value={formData.allocatedMemory}
              onChange={(e) => setFormData({ ...formData, allocatedMemory: e.target.value })}
              min="512"
              step="512"
            />
            <Input
              label="JVM Arguments (Optional)"
              value={formData.jvmArgs}
              onChange={(e) => setFormData({ ...formData, jvmArgs: e.target.value })}
              placeholder="Space-separated JVM arguments"
            />
            <div className="flex space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                {profile ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfilesPage