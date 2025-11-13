# Minecraft Launcher

A modern Minecraft launcher built with Electron and React, featuring profile management and custom skin support.

## Features

- **Profile Management**: Create, edit, delete, and duplicate Minecraft profiles
- **Custom Skins**: Upload and preview PNG skins for each profile
- **JVM Configuration**: Customize JVM options for optimal performance
- **Resolution Settings**: Configure game resolution per profile
- **Default Profile**: Set and remember your default launch profile
- **Persistent Storage**: All settings are saved locally and persist across sessions
- **Offline Compatible**: Works without internet connection after initial setup

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── main.ts              # Electron main process
├── preload.ts           # IPC bridge for renderer
├── models/
│   └── Profile.ts       # Profile data model
├── storage/
│   └── ProfileStore.ts  # Profile persistence layer
├── skin/
│   └── SkinManager.ts   # Skin upload and caching
└── renderer/
    ├── App.tsx          # Main React component
    ├── App.css          # Application styles
    ├── index.tsx        # Renderer entry point
    └── components/
        ├── ProfileList.tsx      # Profile list UI
        ├── ProfileEditor.tsx    # Profile editor form
        └── SkinUploader.tsx     # Skin upload modal
public/
└── index.html           # HTML template
```

## Data Storage

Profiles and skins are stored in the user's application data directory:
- **macOS**: `~/Library/Application Support/minecraft-launcher`
- **Windows**: `%APPDATA%\minecraft-launcher`
- **Linux**: `~/.config/minecraft-launcher`

### Profile Data Format

```json
{
  "id": "uuid",
  "name": "Profile Name",
  "gameVersion": "1.20.1",
  "settings": {
    "jvmOptions": "-Xmx2G -Xms1G",
    "resolution": {
      "width": 1024,
      "height": 768
    },
    "gameDirectory": "/path/to/.minecraft",
    "javaPath": "/path/to/java"
  },
  "skin": {
    "path": "/path/to/skin.png",
    "fileName": "profile-id.png",
    "lastUpdated": 1699999999999
  },
  "createdAt": 1699999999999,
  "updatedAt": 1699999999999
}
```

## API Reference

### Profile API

- `getAll()`: Get all profiles
- `get(id)`: Get a specific profile
- `create(data)`: Create a new profile
- `update(id, updates)`: Update a profile
- `delete(id)`: Delete a profile
- `duplicate(id, newName)`: Duplicate a profile
- `setDefault(id)`: Set default profile
- `getDefault()`: Get default profile

### Skin API

- `upload(profileId, filePath)`: Upload a skin
- `delete(profileId)`: Delete a skin
- `getPath(profileId)`: Get skin file path
- `getPreviewPath(profileId)`: Get preview image path
- `validate(filePath)`: Validate a skin file

### Launch API

- `minecraft(profileId)`: Launch Minecraft with profile

## Development

### Code Style

- TypeScript strict mode enabled
- ESLint for linting
- Prettier for formatting

### Testing

```bash
npm test
```

### Linting

```bash
npm run lint
```

### Formatting

```bash
npm run format
```

## Dependencies

### Core
- **electron**: ^latest - Desktop application framework
- **electron-store**: ^8.1.0 - Persistent storage
- **react**: ^18.2.0 - UI framework
- **react-dom**: ^18.2.0 - React DOM renderer

### Utilities
- **uuid**: ^9.0.0 - UUID generation
- **sharp**: ^0.33.0 - Image processing for skin previews

## Configuration

Default JVM Options:
```
-Xmx2G -Xms1G
```

Default Resolution:
```
1024x768
```

Supported Skin Formats:
- PNG (64x64 or 64x32 pixels recommended)
- Maximum file size: 10MB

## Roadmap

- [ ] Multi-account support
- [ ] Mod management integration
- [ ] Fabric/Forge mod loader support
- [ ] Cloud profile sync
- [ ] Automatic Java detection
- [ ] Performance monitoring
- [ ] Game output logging

## License

MIT

## Support

For issues, please open a GitHub issue or contact the development team.
