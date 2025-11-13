import React, { useState, useEffect } from 'react';

interface ProfileListProps {
  profiles: any[];
  onEdit: (profile: any) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onSetDefault: (id: string) => void;
  onLaunch: (id: string) => void;
  onUploadSkin: (id: string) => void;
}

export default function ProfileList({
  profiles,
  onEdit,
  onDelete,
  onDuplicate,
  onSetDefault,
  onLaunch,
  onUploadSkin,
}: ProfileListProps) {
  const [defaultProfileId, setDefaultProfileId] = useState<string | null>(null);
  const [skinPreviews, setSkinPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    loadDefaultProfile();
    loadSkinPreviews();
  }, [profiles]);

  const loadDefaultProfile = async () => {
    try {
      const defaultProfile = await window.profileAPI.getDefault();
      if (defaultProfile) {
        setDefaultProfileId(defaultProfile.id);
      }
    } catch (error) {
      console.error('Error loading default profile:', error);
    }
  };

  const loadSkinPreviews = async () => {
    const previews: Record<string, string> = {};
    for (const profile of profiles) {
      try {
        const previewPath = await window.skinAPI.getPreviewPath(profile.id);
        if (previewPath) {
          previews[profile.id] = previewPath;
        }
      } catch (error) {
        console.error(`Error loading preview for ${profile.id}:`, error);
      }
    }
    setSkinPreviews(previews);
  };

  if (profiles.length === 0) {
    return (
      <div className="card">
        <p>No profiles found. Create your first profile to get started!</p>
      </div>
    );
  }

  return (
    <div className="profile-list">
      {profiles.map((profile) => (
        <div key={profile.id} className="profile-card">
          <div className="profile-card-image">
            {skinPreviews[profile.id] ? (
              <img src={`file://${skinPreviews[profile.id]}`} alt={`${profile.name} skin`} />
            ) : (
              <span>No Skin</span>
            )}
          </div>

          <div className="profile-card-info">
            <h3>{profile.name}</h3>
            <p>Version: {profile.gameVersion}</p>
            <p>JVM: {profile.settings.jvmOptions}</p>
            <p>
              Resolution: {profile.settings.resolution.width}x{profile.settings.resolution.height}
            </p>
            {defaultProfileId === profile.id && (
              <span className="default-badge">Default</span>
            )}
          </div>

          <div className="profile-card-actions">
            <button
              className="btn btn-success"
              onClick={() => onLaunch(profile.id)}
              title="Launch Minecraft with this profile"
            >
              Launch
            </button>
            <button
              className="btn btn-primary"
              onClick={() => onEdit(profile)}
              title="Edit profile settings"
            >
              Edit
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => onUploadSkin(profile.id)}
              title="Upload a custom skin"
            >
              Skin
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => onDuplicate(profile.id)}
              title="Create a copy of this profile"
            >
              Duplicate
            </button>
            {defaultProfileId !== profile.id && (
              <button
                className="btn btn-secondary"
                onClick={() => onSetDefault(profile.id)}
                title="Set as default profile"
              >
                Set Default
              </button>
            )}
            <button
              className="btn btn-danger"
              onClick={() => onDelete(profile.id)}
              title="Delete this profile"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
