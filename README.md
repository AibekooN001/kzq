# Minecraft Version Manager

A modern Electron-based Minecraft launcher with robust version management capabilities.

## Features

- **Version Management**: Browse and manage multiple Minecraft versions (release, snapshot, beta, alpha, custom)
- **Manifest Caching**: Automatic caching with configurable refresh intervals
- **Offline Fallback**: Continue working even when offline using cached manifests
- **Multiple Sources**: Support for official Mojang API and community mirrors
- **Custom Versions**: Add and manage modded/custom Minecraft versions
- **Install Tracking**: Track download and installation status for each version
- **User Preferences**: Set default version and track last-used version
- **Filtering & Search**: Filter by version type, source, install status, and search by name

## Architecture

### Backend (Main Process)

- **VersionService**: Core service for fetching and managing version manifests
- **StorageService**: Persistent storage using `electron-store`
- **IPC Handlers**: Electron IPC layer for renderer communication

### Frontend (Renderer Process)

- **Zustand Store**: Lightweight state management for version data
- **React Components**: 
  - `VersionList`: Display available versions
  - `VersionDetails`: Show detailed version information
  - `VersionFilters`: Filter and search versions
- **Version API**: Typed IPC wrapper for type-safe communication

## Project Structure

```
src/
├── main/                   # Main process (Node.js)
│   ├── services/
│   │   ├── VersionService.ts
│   │   └── StorageService.ts
│   ├── ipc/
│   │   └── versionHandlers.ts
│   ├── main.ts
│   └── preload.ts
├── renderer/               # Renderer process (React)
│   ├── components/
│   ├── stores/
│   ├── App.tsx
│   └── main.tsx
├── types/                  # Shared TypeScript types
│   └── version.types.ts
└── shared/                 # Shared utilities
    └── ipc.ts

tests/                      # Unit and integration tests
```

## Development

Install dependencies:
```bash
npm install
```

Run in development mode:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Run tests:
```bash
npm test
```

## API Overview

### Main Process API

#### VersionService

```typescript
const service = new VersionService(storageService, options);

// Get version catalog with optional filtering
const catalog = await service.getCatalog({ 
  channels: ['release', 'snapshot'],
  searchQuery: '1.20'
});

// Get detailed version information
const details = await service.getVersionDetails('1.20.1');

// Refresh manifest from remote source
await service.refreshManifest();

// Track installation
service.updateInstallState(versionId, 'downloading', 50);
await service.startDownload(versionId);

// User preferences
service.setDefaultVersion(versionId);
const selection = service.getUserSelection();

// Custom versions
service.addCustomVersion({ id, name, type: 'custom', ... });
```

### Renderer Process API

```typescript
// Access via window.versionApi exposed through preload
const response = await window.versionApi.getCatalog(filter);
const details = await window.versionApi.getDetails(versionId);
await window.versionApi.startDownload(versionId);
```

## Storage

Data is persisted using `electron-store`:

- **Cached Manifests**: Version manifests with expiry timestamps
- **Install States**: Installation status and progress for each version
- **User Selection**: Default version and last-used version preferences
- **Custom Versions**: User-added custom/modded versions

## Error Handling

All IPC calls return structured responses:

```typescript
interface VersionServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  offline?: boolean;
}
```

- Network failures automatically fall back to cached data
- Offline mode is indicated in responses
- Detailed error messages for troubleshooting

## Testing

Tests are written using Vitest and cover:

- Manifest fetching and caching
- Offline fallback behavior
- Custom version management
- Install state tracking
- IPC communication

Run tests with:
```bash
npm test
```

## License

MIT
