# ORDA Launcher

A modern, feature-rich Minecraft launcher built with React, TypeScript, and Electron.

## Features

- **Modern UI**: Clean, responsive interface with dark mode support
- **Version Management**: Browse, download, and manage Minecraft versions
- **Profile System**: Create and customize game profiles with different settings
- **Download Management**: Track download progress with real-time updates
- **Notifications**: Toast notifications for user feedback
- **Settings**: Comprehensive configuration options
- **Performance**: Optimized with skeleton loaders and efficient state management

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router
- **Build Tool**: Vite
- **Desktop**: Electron
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run dev
```

### Building

Build for production:
```bash
npm run build
```

### Type Checking

Run TypeScript type checking:
```bash
npm run type-check
```

### Linting

Run ESLint:
```bash
npm run lint
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button/         # Button component
│   ├── Card/           # Card component
│   ├── Input/          # Input component
│   ├── Layout/         # Layout components
│   ├── Notifications/   # Notification system
│   └── ...
├── pages/              # Page components
│   ├── Dashboard.tsx    # Main dashboard
│   ├── Versions.tsx     # Version browser
│   ├── Downloads.tsx    # Download management
│   ├── Profiles.tsx     # Profile management
│   ├── Settings.tsx     # Settings page
│   └── About.tsx        # About page
├── stores/             # Zustand state stores
│   ├── appStore.ts      # Global app state
│   ├── versionStore.ts  # Version and profile state
│   └── downloadStore.ts # Download state
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── App.tsx             # Main app component
```

## Features Overview

### Dashboard
- Overview of recent versions and profiles
- Active download status
- Quick actions for launching profiles
- Statistics and usage metrics

### Version Management
- Browse available Minecraft versions
- Filter by type (release, snapshot, beta, alpha)
- Download and manage versions
- Search functionality

### Profile System
- Create custom game profiles
- Configure Java settings and memory allocation
- Set custom game directories
- Duplicate and manage profiles

### Download Management
- Real-time download progress
- Pause, resume, and cancel downloads
- Download history and status
- Bandwidth management

### Settings
- Theme preferences (light/dark/system)
- Language selection
- Download locations
- Performance settings
- Network configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.