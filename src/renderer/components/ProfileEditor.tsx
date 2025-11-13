import React, { useState } from 'react';

interface ProfileEditorProps {
  profile: any;
  onSave: (profileData: any) => void;
  onCancel: () => void;
}

export default function ProfileEditor({ profile, onSave, onCancel }: ProfileEditorProps) {
  const [formData, setFormData] = useState({
    name: profile.name || '',
    gameVersion: profile.gameVersion || '1.20.1',
    settings: {
      jvmOptions: profile.settings?.jvmOptions || '-Xmx2G -Xms1G',
      resolution: {
        width: profile.settings?.resolution?.width || 1024,
        height: profile.settings?.resolution?.height || 768,
      },
      gameDirectory: profile.settings?.gameDirectory || '',
      javaPath: profile.settings?.javaPath || '',
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Profile name is required';
    }

    if (!formData.gameVersion.trim()) {
      newErrors.gameVersion = 'Game version is required';
    }

    if (formData.settings.resolution.width < 320 || formData.settings.resolution.width > 7680) {
      newErrors.width = 'Width must be between 320 and 7680';
    }

    if (formData.settings.resolution.height < 240 || formData.settings.resolution.height > 4320) {
      newErrors.height = 'Height must be between 240 and 4320';
    }

    if (!formData.settings.jvmOptions.trim()) {
      newErrors.jvmOptions = 'JVM options cannot be empty';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name.startsWith('resolution.')) {
      const key = name.split('.')[1];
      setFormData({
        ...formData,
        settings: {
          ...formData.settings,
          resolution: {
            ...formData.settings.resolution,
            [key]: parseInt(value) || 0,
          },
        },
      });
    } else if (name.startsWith('settings.')) {
      const key = name.split('.')[1];
      setFormData({
        ...formData,
        settings: {
          ...formData.settings,
          [key]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSave(formData);
  };

  return (
    <div className="card">
      <h2>{profile.id ? 'Edit Profile' : 'Create New Profile'}</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Profile Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Vanilla Survival"
          />
          {errors.name && <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px' }}>{errors.name}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="gameVersion">Minecraft Version *</label>
          <input
            type="text"
            id="gameVersion"
            name="gameVersion"
            value={formData.gameVersion}
            onChange={handleChange}
            placeholder="e.g., 1.20.1"
          />
          {errors.gameVersion && (
            <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px' }}>{errors.gameVersion}</p>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="width">Resolution Width (px) *</label>
            <input
              type="number"
              id="width"
              name="resolution.width"
              value={formData.settings.resolution.width}
              onChange={handleChange}
              min="320"
              max="7680"
            />
            {errors.width && <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px' }}>{errors.width}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="height">Resolution Height (px) *</label>
            <input
              type="number"
              id="height"
              name="resolution.height"
              value={formData.settings.resolution.height}
              onChange={handleChange}
              min="240"
              max="4320"
            />
            {errors.height && <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px' }}>{errors.height}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="jvmOptions">JVM Options *</label>
          <textarea
            id="jvmOptions"
            name="settings.jvmOptions"
            value={formData.settings.jvmOptions}
            onChange={handleChange}
            placeholder="-Xmx2G -Xms1G"
            rows={3}
          />
          {errors.jvmOptions && (
            <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px' }}>{errors.jvmOptions}</p>
          )}
          <p style={{ fontSize: '12px', color: '#aaa', marginTop: '4px' }}>
            Examples: -Xmx4G (max heap), -Xms1G (initial heap), -XX:+UseG1GC
          </p>
        </div>

        <div className="form-group">
          <label htmlFor="gameDirectory">Game Directory (optional)</label>
          <input
            type="text"
            id="gameDirectory"
            name="settings.gameDirectory"
            value={formData.settings.gameDirectory}
            onChange={handleChange}
            placeholder="/path/to/.minecraft"
          />
        </div>

        <div className="form-group">
          <label htmlFor="javaPath">Java Path (optional)</label>
          <input
            type="text"
            id="javaPath"
            name="settings.javaPath"
            value={formData.settings.javaPath}
            onChange={handleChange}
            placeholder="/path/to/java"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-success">
            Save Profile
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
