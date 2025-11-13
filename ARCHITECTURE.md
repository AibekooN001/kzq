# Minecraft Launcher - Architecture Documentation

## Overview

The Minecraft Launcher is built as a cross-platform desktop application using Electron and React. It provides profile management, custom skin support, and game launch capabilities.

## System Architecture

### Multi-Process Architecture

```
┌─────────────────────────────────────────┐
│         Electron Main Process           │
│  - Profile Store Management             │
│  - Skin Manager & File Operations       │
│  - IPC Event Handlers                   │
│  - Application Lifecycle                │
└────────────┬────────────────────────────┘
             │ IPC Bridge (Preload)
┌────────────▼────────────────────────────┐
│       Electron Renderer Process         │
│  - React UI Components                  │
│  - User Interactions                    │
│  - Profile Editor                       │
│  - Skin Uploader                        │
└─────────────────────────────────────────┘
```

## Data Layer

### Profile Model

```typescript
Profile {
  id: UUID
  name: string
  gameVersion: string
  settings: {
    jvmOptions: string
    resolution: { width, height }
    gameDirectory?: string
    javaPath?: string
  }
  skin?: SkinMetadata
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Storage Architecture

**ProfileStore**
- Manages CRUD operations on profiles
- Uses electron-store for persistent storage
- Implements migration system for schema updates
- Maintains default profile reference
- Data locations:
  - macOS: `~/Library/Application Support/minecraft-launcher`
  - Windows: `%APPDATA%\minecraft-launcher`
  - Linux: `~/.config/minecraft-launcher`

**SkinManager**
- Handles skin file upload and validation
- Generates thumbnail previews using sharp
- Manages skin file caching
- Provides offline access to skin files
- Skin cache directory: `.skins/` within profile store

## Component Hierarchy

```
App
├── ProfileList
│   └── ProfileCard (for each profile)
├── ProfileEditor
│   ├── NameInput
│   ├── VersionSelector
│   ├── ResolutionSettings
│   └── JVMOptionsEditor
└── SkinUploader
    ├── DragDropZone
    └── FilePreview
```

## IPC Communication

### Profile IPC Events

| Event | Direction | Purpose |
|-------|-----------|---------|
| `profiles:getAll` | Renderer → Main | Fetch all profiles |
| `profiles:get` | Renderer → Main | Get specific profile |
| `profiles:create` | Renderer → Main | Create new profile |
| `profiles:update` | Renderer → Main | Update profile |
| `profiles:delete` | Renderer → Main | Delete profile |
| `profiles:duplicate` | Renderer → Main | Clone profile |
| `profiles:setDefault` | Renderer → Main | Set default profile |
| `profiles:getDefault` | Renderer → Main | Get default profile |

### Skin IPC Events

| Event | Direction | Purpose |
|-------|-----------|---------|
| `skin:upload` | Renderer → Main | Upload skin file |
| `skin:delete` | Renderer → Main | Remove skin |
| `skin:getPath` | Renderer → Main | Get skin file path |
| `skin:getPreviewPath` | Renderer → Main | Get preview thumbnail |
| `skin:validate` | Renderer → Main | Validate skin file |

### Launch IPC Events

| Event | Direction | Purpose |
|-------|-----------|---------|
| `launch:minecraft` | Renderer → Main | Launch game with profile |

## Data Flow

### Profile Creation Flow

```
UI Input
  ↓
ProfileEditor Component
  ↓
Validation
  ↓
window.profileAPI.create(data)
  ↓
Preload Bridge
  ↓
IPC Main: profiles:create
  ↓
ProfileStore.createProfile()
  ↓
electron-store write
  ↓
File System Persistence
  ↓
Response back to UI
  ↓
Profile List Updated
```

### Skin Upload Flow

```
User Selection
  ↓
File Validation
  ↓
window.skinAPI.upload(profileId, path)
  ↓
Preload Bridge
  ↓
IPC Main: skin:upload
  ↓
SkinManager.uploadSkin()
  ↓
File Copy to Cache
  ↓
Preview Generation (sharp)
  ↓
Profile Metadata Update
  ↓
Store Update
  ↓
Response with Preview
  ↓
UI Updated with Preview
```

### Minecraft Launch Flow

```
User Click Launch
  ↓
Get Profile Settings
  ↓
window.launchAPI.minecraft(profileId)
  ↓
IPC Main: launch:minecraft
  ↓
Fetch Profile & Skin Path
  ↓
Build Launch Configuration
  ↓
External Launcher Integration
  ↓
Apply Settings & Skin
  ↓
Launch Game Process
```

## Storage & Persistence

### Profile Data Storage

Profiles are stored in JSON format within electron-store:

```json
{
  "__schemaVersion__": 1,
  "profiles": {
    "uuid-1": { ... },
    "uuid-2": { ... }
  },
  "defaultProfileId": "uuid-1"
}
```

### File System Structure

```
~/.launcher/
├── profiles/
│   ├── config.json (electron-store)
│   └── .skins/
│       ├── profile-id-1.png
│       ├── profile-id-1-preview.png
│       └── ...
```

## Migration System

The application uses a versioned migration system for schema updates:

1. **MigrationManager** tracks schema version
2. **Migrations** array contains upgrade steps
3. **Automatic Execution** on store initialization
4. **Version-based** approach allows multiple version jumps

Example migration:
```typescript
{
  version: 2,
  migrate: (store) => {
    const profiles = store.get('profiles');
    // Transform profiles to new schema
    store.set('profiles', updatedProfiles);
  }
}
```

## Security

### IPC Security

- **Context Isolation**: Enabled in BrowserWindow
- **Preload Script**: Bridges renderer and main process safely
- **API Exposure**: Only necessary APIs exposed via contextBridge
- **No nodeIntegration**: Renderer cannot access Node.js directly

### File Validation

- PNG format verification
- File size limits (10MB)
- Path validation
- Safe file operations

## Performance Considerations

### Caching Strategy

- **Skin Previews**: Generated once and cached
- **Profile Data**: Loaded into memory at startup
- **Lazy Loading**: Skins loaded on-demand

### Optimization

- **Debounced Updates**: Form input debouncing
- **Efficient Re-renders**: React component optimization
- **Image Processing**: Sharp for fast thumbnail generation

## Testing Strategy

### Unit Tests
- Profile model tests
- Validation logic tests
- Migration logic tests

### Integration Tests
- IPC communication
- Store operations
- File operations

### Manual Testing
- UI interaction
- Profile CRUD operations
- Skin upload workflow
- Launch integration

## Future Enhancements

1. **Database Migration**: Move to SQLite for complex queries
2. **Cloud Sync**: Profile synchronization across devices
3. **Mod Management**: Integrate mod loaders
4. **Performance Profiling**: Real-time JVM monitoring
5. **Multi-Account**: Support multiple gaming accounts
6. **Auto-Updates**: Self-updating application

## Dependencies

### Production
- **electron-store**: Persistent storage
- **uuid**: Unique identifier generation
- **react**: UI framework
- **react-dom**: DOM rendering
- **sharp**: Image processing

### Development
- **typescript**: Type safety
- **electron**: Desktop framework
- **jest**: Testing framework
- **eslint**: Code linting
- **prettier**: Code formatting

## Deployment

### Build Process
```bash
npm run build        # Compile TypeScript
npm run start        # Run app locally
npm run package      # Create distributable
```

### Platform Support
- Windows (x64, x32)
- macOS (x64, arm64)
- Linux (AppImage, deb)

## Troubleshooting

### Common Issues

1. **Profile not persisting**: Check electron-store path permissions
2. **Skin preview not showing**: Verify sharp installation
3. **Launch fails**: Check profile settings and Java path
4. **IPC errors**: Verify preload script is loaded
