# Minecraft Free-Play Launcher

A Node.js-based launcher for Minecraft that provides reliable downloading, installation, caching, and launching of Minecraft versions without requiring official authentication (free play).

## Features

- **Download Pipeline**: Concurrent downloads of client jars, libraries, assets, and JVM runtime per selected version
- **Checksum Validation**: Ensures downloaded files are valid using SHA1 checksums
- **Resumable Downloads**: Supports resuming interrupted downloads
- **Disk Cache Management**: Efficient caching with configurable storage directory
- **Profile Management**: Multiple parallel version installs with profile-based configuration
- **Launch Orchestration**: Generates JVM arguments, classpath, and configuration for offline play
- **Progress Reporting**: Real-time progress updates via event streams
- **Error Handling**: Comprehensive error handling with retry logic and cancellation support

## Free-Play Limitations

This launcher operates in **offline/free-play mode** and has the following limitations:

### Authentication
- **No Official Auth**: Does not connect to Mojang's authentication servers
- **Offline UUIDs**: Generates UUIDs based on username (offline mode)
- **No Skins**: Player skins will not be available
- **No Premium Features**: Access to premium servers and features is not available

### Multiplayer
- **Local Only**: Can only connect to offline/cracked servers
- **No Realms**: Minecraft Realms are not accessible
- **No Official Servers**: Cannot join official Minecraft servers

### Services
- **No Marketplace**: Cannot access Minecraft Marketplace
- **No Sync**: No world/sync with official accounts
- **No Achievements**: Achievements are not tracked online

## Installation

```bash
npm install
npm run build
```

## Quick Start

```typescript
import { MinecraftManager } from './src/index.js';

// Initialize the manager
const manager = new MinecraftManager({
  cacheDir: './minecraft-cache',
  maxConcurrentDownloads: 4
});

await manager.initialize();

// Get available versions
const versions = await manager.getAvailableVersions();
console.log('Latest version:', versions.latest.release);

// Create a profile
const profile = await manager.createProfile('Player', versions.latest.release);

// Install version (downloads if needed)
await manager.installVersion(profile.version);

// Launch the game
await manager.launchProfile(profile.id);
```

## API Reference

### MinecraftManager

The main class that orchestrates all launcher functionality.

#### Constructor Options

```typescript
interface MinecraftManagerConfig {
  cacheDir?: string;              // Default: ~/.minecraft-freeplay
  maxConcurrentDownloads?: number; // Default: 4
  retryAttempts?: number;          // Default: 3
  retryDelay?: number;            // Default: 1000ms
  timeout?: number;               // Default: 30000ms
}
```

#### Events

- `progress`: Emitted during downloads with progress information
- `error`: Emitted when an error occurs during downloads
- `install-start`: Emitted when version installation starts
- `install-complete`: Emitted when version installation completes
- `launch-start`: Emitted when game launch starts
- `game-output`: Emitted with game process output
- `game-exit`: Emitted when game process exits
- `launch-error`: Emitted when launch fails

#### Methods

- `initialize()`: Initialize cache directories and cleanup
- `getAvailableVersions()`: Fetch available Minecraft versions
- `installVersion(versionId)`: Download and install a specific version
- `createProfile(name, version, gameDir?)`: Create a new profile
- `getProfiles()`: Get all profiles
- `getProfile(profileId)`: Get a specific profile
- `updateProfile(profileId, updates)`: Update profile settings
- `deleteProfile(profileId)`: Delete a profile
- `launchProfile(profileId)`: Launch game with specified profile
- `stopGame()`: Stop running game process
- `isGameRunning()`: Check if game is currently running
- `getCacheInfo()`: Get cache size information
- `clearCache()`: Clear all cached files
- `validateCache()`: Validate cached file integrity
- `cancelAllDownloads()`: Cancel all active downloads

### Profile Management

Profiles contain game configuration:

```typescript
interface Profile {
  id: string;           // Unique identifier
  name: string;         // Display name
  version: string;      // Minecraft version
  gameDir: string;      // Game directory
  javaDir?: string;     // Custom Java directory
  jvmArgs?: string[];   // Custom JVM arguments
  gameArgs?: string[];  // Custom game arguments
  width?: number;       // Window width
  height?: number;      // Window height
  fullscreen?: boolean; // Fullscreen mode
  lastUsed?: Date;      // Last used timestamp
  created: Date;        // Creation timestamp
}
```

## Cache Structure

The launcher creates the following directory structure:

```
cache-dir/
├── versions/           # Version metadata and client jars
│   └── {version}/
│       ├── {version}.json
│       └── client.jar
├── libraries/          # Game libraries
│   └── {maven-path}/
└── assets/            # Game assets
    ├── indexes/       # Asset indexes
    └── objects/       # Asset objects
        └── {hash-prefix}/
```

## Example Usage

See `src/example.ts` for a complete example demonstrating:

- Initializing the manager
- Getting available versions
- Creating profiles
- Installing versions
- Monitoring progress
- Launching the game

## Error Handling

The launcher provides comprehensive error handling:

```typescript
manager.on('error', (error) => {
  switch (error.type) {
    case 'network':
      console.log('Network error, will retry:', error.item);
      break;
    case 'checksum':
      console.log('File corrupted, redownloading:', error.item);
      break;
    case 'filesystem':
      console.log('File system error:', error.error);
      break;
    case 'parse':
      console.log('Invalid data format:', error.item);
      break;
  }
});
```

## Development

```bash
# Development mode
npm run dev

# Build
npm run build

# Run example
npm run build && node dist/example.js
```

## Dependencies

- Node.js 18+ with ES modules support
- Java runtime (for launching Minecraft)
- Internet connection (for initial downloads)

## License

MIT License - see LICENSE file for details.

## Disclaimer

This launcher is designed for educational purposes and playing Minecraft in offline mode. It does not provide access to premium features, multiplayer on official servers, or any services requiring legitimate authentication. Users should own a legitimate copy of Minecraft to comply with Mojang's terms of service.