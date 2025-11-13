# Minecraft Launcher - API Documentation

## Overview

The Minecraft Launcher exposes three main APIs through the IPC bridge: Profile API, Skin API, and Launch API.

## Profile API

### Methods

#### `getAll(): Promise<Profile[]>`

Fetches all stored profiles.

**Returns:** Promise resolving to an array of profile objects.

**Example:**
```typescript
const profiles = await window.profileAPI.getAll();
console.log(profiles);
```

#### `get(id: string): Promise<Profile | null>`

Fetches a specific profile by ID.

**Parameters:**
- `id` (string): The profile UUID

**Returns:** Promise resolving to a profile object or null if not found.

**Example:**
```typescript
const profile = await window.profileAPI.get('uuid-1234');
```

#### `create(data: ProfileData): Promise<Profile>`

Creates a new profile.

**Parameters:**
- `data` (object):
  - `name` (string): Profile name
  - `gameVersion` (string): Minecraft version (e.g., "1.20.1")
  - `settings` (object, optional):
    - `jvmOptions` (string): JVM options
    - `resolution` (object):
      - `width` (number): Resolution width in pixels
      - `height` (number): Resolution height in pixels
    - `gameDirectory` (string, optional): Custom game directory path
    - `javaPath` (string, optional): Custom Java executable path

**Returns:** Promise resolving to the created profile object.

**Example:**
```typescript
const newProfile = await window.profileAPI.create({
  name: 'My Profile',
  gameVersion: '1.20.1',
  settings: {
    jvmOptions: '-Xmx4G -Xms2G',
    resolution: { width: 1920, height: 1080 }
  }
});
```

#### `update(id: string, updates: Partial<Profile>): Promise<Profile | null>`

Updates an existing profile.

**Parameters:**
- `id` (string): The profile UUID
- `updates` (object): Fields to update

**Returns:** Promise resolving to updated profile or null if not found.

**Example:**
```typescript
const updated = await window.profileAPI.update('uuid-1234', {
  name: 'Updated Name',
  settings: {
    jvmOptions: '-Xmx8G -Xms4G',
    resolution: { width: 2560, height: 1440 }
  }
});
```

#### `delete(id: string): Promise<boolean>`

Deletes a profile and associated skin data.

**Parameters:**
- `id` (string): The profile UUID

**Returns:** Promise resolving to true if successful, false otherwise.

**Example:**
```typescript
const deleted = await window.profileAPI.delete('uuid-1234');
```

#### `duplicate(id: string, newName: string): Promise<Profile | null>`

Creates a copy of an existing profile with a new name.

**Parameters:**
- `id` (string): The profile UUID to duplicate
- `newName` (string): Name for the new profile

**Returns:** Promise resolving to the new profile or null if source not found.

**Example:**
```typescript
const copy = await window.profileAPI.duplicate('uuid-1234', 'Copy of Profile');
```

#### `setDefault(id: string): Promise<boolean>`

Sets a profile as the default profile for launching.

**Parameters:**
- `id` (string): The profile UUID

**Returns:** Promise resolving to true if successful, false if profile not found.

**Example:**
```typescript
const success = await window.profileAPI.setDefault('uuid-1234');
```

#### `getDefault(): Promise<Profile | null>`

Fetches the current default profile.

**Returns:** Promise resolving to the default profile or null if not set.

**Example:**
```typescript
const defaultProfile = await window.profileAPI.getDefault();
```

## Skin API

### Methods

#### `upload(profileId: string, skinFilePath: string): Promise<SkinUploadResult>`

Uploads a custom skin for a profile.

**Parameters:**
- `profileId` (string): The profile UUID
- `skinFilePath` (string): Path to the PNG skin file

**Returns:** Promise resolving to an object:
```typescript
{
  success: boolean;
  skinPath?: string;      // Path to stored skin file
  previewPath?: string;   // Path to generated preview
  error?: string;         // Error message if failed
}
```

**Example:**
```typescript
const result = await window.skinAPI.upload('uuid-1234', '/path/to/skin.png');
if (result.success) {
  console.log('Skin uploaded:', result.previewPath);
}
```

#### `delete(profileId: string): Promise<boolean>`

Removes the skin from a profile.

**Parameters:**
- `profileId` (string): The profile UUID

**Returns:** Promise resolving to true if successful, false otherwise.

**Example:**
```typescript
const deleted = await window.skinAPI.delete('uuid-1234');
```

#### `getPath(profileId: string): Promise<string | null>`

Gets the file system path to a profile's skin.

**Parameters:**
- `profileId` (string): The profile UUID

**Returns:** Promise resolving to the file path or null if no skin.

**Example:**
```typescript
const skinPath = await window.skinAPI.getPath('uuid-1234');
if (skinPath) {
  console.log('Skin file:', skinPath);
}
```

#### `getPreviewPath(profileId: string): Promise<string | null>`

Gets the file system path to a profile's skin preview thumbnail.

**Parameters:**
- `profileId` (string): The profile UUID

**Returns:** Promise resolving to the preview path or null if no preview.

**Example:**
```typescript
const previewPath = await window.skinAPI.getPreviewPath('uuid-1234');
if (previewPath) {
  // Use with file:// protocol in img src
  const img = document.createElement('img');
  img.src = `file://${previewPath}`;
}
```

#### `validate(filePath: string): Promise<ValidationResult>`

Validates a skin file before upload.

**Parameters:**
- `filePath` (string): Path to the file to validate

**Returns:** Promise resolving to:
```typescript
{
  valid: boolean;
  error?: string;  // Error message if invalid
}
```

**Validation Rules:**
- Must be PNG format
- Maximum 10MB file size
- File must exist

**Example:**
```typescript
const validation = await window.skinAPI.validate('/path/to/file.png');
if (!validation.valid) {
  console.error('Validation failed:', validation.error);
}
```

## Launch API

### Methods

#### `minecraft(profileId: string): Promise<LaunchResult>`

Launches Minecraft with the specified profile configuration.

**Parameters:**
- `profileId` (string): The profile UUID to launch with

**Returns:** Promise resolving to:
```typescript
{
  success: boolean;
  config?: {
    profileId: string;
    name: string;
    gameVersion: string;
    settings: ProfileSettings;
    skinPath?: string;
  };
  error?: string;  // Error message if failed
}
```

**Example:**
```typescript
const result = await window.launchAPI.minecraft('uuid-1234');
if (result.success) {
  console.log('Launching with config:', result.config);
}
```

## Data Models

### Profile Object

```typescript
interface Profile {
  id: string;                    // UUID
  name: string;                  // Profile name
  gameVersion: string;           // Minecraft version
  settings: ProfileSettings;
  skin?: SkinMetadata;           // Optional skin info
  createdAt: number;             // Timestamp
  updatedAt: number;             // Timestamp
}
```

### ProfileSettings Object

```typescript
interface ProfileSettings {
  jvmOptions: string;            // JVM startup options
  resolution: {
    width: number;               // Screen width
    height: number;              // Screen height
  };
  gameDirectory?: string;        // Optional .minecraft path
  javaPath?: string;             // Optional Java executable path
}
```

### SkinMetadata Object

```typescript
interface SkinMetadata {
  path?: string;                 // Absolute file path
  fileName?: string;             // File name in cache
  lastUpdated?: number;          // Upload timestamp
}
```

## Error Handling

All APIs return promises and may reject with errors. Always wrap calls in try-catch:

```typescript
try {
  const profile = await window.profileAPI.get('uuid');
} catch (error) {
  console.error('API error:', error);
}
```

## Event Validation

### Profile Name Validation
- Required field
- Must be unique within a session (enforced by UI)
- No special length restrictions

### Resolution Validation
- Width: 320-7680 pixels
- Height: 240-4320 pixels

### JVM Options Validation
- Cannot be empty
- Free-form string (no validation of syntax)
- Common options:
  - `-Xmx2G` (max heap)
  - `-Xms1G` (initial heap)
  - `-XX:+UseG1GC` (garbage collector)

### Skin File Validation
- Format: PNG only
- Max size: 10MB
- Recommended dimensions: 64x64 or 64x32 pixels

## Usage Examples

### Complete Profile Creation and Launch Workflow

```typescript
// 1. Create a new profile
const profile = await window.profileAPI.create({
  name: 'Vanilla Survival',
  gameVersion: '1.20.1',
  settings: {
    jvmOptions: '-Xmx4G -Xms2G -XX:+UseG1GC',
    resolution: { width: 1920, height: 1080 }
  }
});

// 2. Upload a skin
const skinResult = await window.skinAPI.upload(profile.id, '/path/to/skin.png');
if (skinResult.success) {
  console.log('Skin uploaded:', skinResult.previewPath);
}

// 3. Set as default
await window.profileAPI.setDefault(profile.id);

// 4. Launch the game
const launchResult = await window.launchAPI.minecraft(profile.id);
if (launchResult.success) {
  console.log('Game launching with profile:', launchResult.config.name);
}
```

### List All Profiles with Skins

```typescript
const profiles = await window.profileAPI.getAll();

for (const profile of profiles) {
  const previewPath = await window.skinAPI.getPreviewPath(profile.id);
  console.log(`${profile.name}: ${previewPath || 'No skin'}`);
}
```
