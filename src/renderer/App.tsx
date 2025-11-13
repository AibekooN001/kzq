import React, { useState, useEffect } from 'react';
import ProfileList from './components/ProfileList';
import ProfileEditor from './components/ProfileEditor';
import SkinUploader from './components/SkinUploader';
import './App.css';

type ViewMode = 'list' | 'edit' | 'new';

interface SelectedProfile {
  id?: string;
  name?: string;
  gameVersion?: string;
  settings?: any;
  skin?: any;
}

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedProfile, setSelectedProfile] = useState<SelectedProfile | null>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [showSkinUploader, setShowSkinUploader] = useState(false);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const allProfiles = await window.profileAPI.getAll();
      setProfiles(allProfiles);
    } catch (error) {
      console.error('Error loading profiles:', error);
    }
  };

  const handleNewProfile = () => {
    setSelectedProfile({
      name: '',
      gameVersion: '1.20.1',
      settings: {
        jvmOptions: '-Xmx2G -Xms1G',
        resolution: { width: 1024, height: 768 },
      },
    });
    setViewMode('new');
  };

  const handleEditProfile = (profile: any) => {
    setSelectedProfile(profile);
    setViewMode('edit');
  };

  const handleSaveProfile = async (profileData: any) => {
    try {
      if (viewMode === 'new') {
        await window.profileAPI.create(profileData);
      } else if (selectedProfile?.id) {
        await window.profileAPI.update(selectedProfile.id, profileData);
      }
      setViewMode('list');
      setSelectedProfile(null);
      loadProfiles();
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const handleDeleteProfile = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      try {
        await window.profileAPI.delete(id);
        loadProfiles();
      } catch (error) {
        console.error('Error deleting profile:', error);
      }
    }
  };

  const handleDuplicateProfile = async (id: string) => {
    const name = prompt('Enter new profile name:');
    if (name) {
      try {
        await window.profileAPI.duplicate(id, name);
        loadProfiles();
      } catch (error) {
        console.error('Error duplicating profile:', error);
      }
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await window.profileAPI.setDefault(id);
      loadProfiles();
    } catch (error) {
      console.error('Error setting default profile:', error);
    }
  };

  const handleLaunchMinecraft = async (id: string) => {
    try {
      const result = await window.launchAPI.minecraft(id);
      if (result.success) {
        alert(`Launching Minecraft with profile: ${result.config.name}`);
      } else {
        alert('Failed to launch Minecraft');
      }
    } catch (error) {
      console.error('Error launching Minecraft:', error);
    }
  };

  const handleUploadSkin = async (profileId: string, filePath: string) => {
    try {
      const result = await window.skinAPI.upload(profileId, filePath);
      if (result.success) {
        alert('Skin uploaded successfully!');
        loadProfiles();
        setShowSkinUploader(false);
      } else {
        alert(`Upload failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error uploading skin:', error);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Minecraft Launcher</h1>
      </header>

      <main className="app-main">
        {viewMode === 'list' && (
          <>
            <button className="btn btn-primary" onClick={handleNewProfile}>
              + New Profile
            </button>
            <ProfileList
              profiles={profiles}
              onEdit={handleEditProfile}
              onDelete={handleDeleteProfile}
              onDuplicate={handleDuplicateProfile}
              onSetDefault={handleSetDefault}
              onLaunch={handleLaunchMinecraft}
              onUploadSkin={() => setShowSkinUploader(true)}
            />
          </>
        )}

        {(viewMode === 'edit' || viewMode === 'new') && selectedProfile && (
          <ProfileEditor
            profile={selectedProfile}
            onSave={handleSaveProfile}
            onCancel={() => {
              setViewMode('list');
              setSelectedProfile(null);
            }}
          />
        )}

        {showSkinUploader && selectedProfile && (
          <SkinUploader
            profileId={selectedProfile.id}
            onUpload={(filePath) => handleUploadSkin(selectedProfile.id!, filePath)}
            onCancel={() => setShowSkinUploader(false)}
          />
        )}
      </main>
    </div>
  );
}
