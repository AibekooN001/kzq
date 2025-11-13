# ORDA Minecraft Launcher

A modern, cross-platform Minecraft launcher built with Electron, React, TypeScript, and Vite.

## Features

- 🚀 Fast development with Vite and hot module replacement
- 🔒 Secure IPC communication between main and renderer processes
- 📦 Cross-platform builds for Windows, macOS, and Linux
- 🎨 Modern React UI with TypeScript
- 🔧 ESLint and Prettier for code quality
- 🪝 Git hooks with Husky and lint-staged
- 🤖 CI/CD with GitHub Actions

## Project Structure

```
orda-minecraft-launcher/
├── app/
│   ├── main/           # Electron main process (Node.js)
│   │   ├── index.ts    # Main entry point
│   │   ├── window.ts   # Window management
│   │   ├── config.ts   # Configuration
│   │   └── ipc-handlers.ts # IPC handlers
│   ├── renderer/       # React application (Browser)
│   │   ├── src/
│   │   │   ├── App.tsx
│   │   │   ├── App.css
│   │   │   ├── main.tsx
│   │   │   └── index.css
│   │   └── index.html
│   ├── preload/        # Preload scripts (Bridge)
│   │   ├── index.ts    # Secure IPC bridge
│   │   └── global.d.ts # Type definitions
│   └── shared/         # Shared code and types
│       ├── types.ts
│       └── constants.ts
├── scripts/
│   └── dev.js          # Development script
├── .github/
│   └── workflows/
│       └── ci.yml      # CI/CD pipeline
└── dist/               # Build output (generated)
```

## Prerequisites

- Node.js 20.x or later
- npm 10.x or later

## Getting Started

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd orda-minecraft-launcher

# Install dependencies
npm install
```

### Development

Start the development server with hot reload:

```bash
npm run dev
```

This will:

1. Start the Vite dev server for the renderer process
2. Compile the main process with TypeScript
3. Launch Electron with hot reload enabled
4. Open DevTools automatically

### Building

Build the application for production:

```bash
# Build all components
npm run build

# Package for all platforms
npm run package

# Package for specific platforms
npm run package:win    # Windows
npm run package:mac    # macOS
npm run package:linux  # Linux
```

Build artifacts will be in `dist/packaged/`.

## Available Scripts

- `npm run dev` - Start development mode with hot reload
- `npm run build` - Build for production
- `npm run package` - Package the app for all platforms
- `npm run package:win` - Package for Windows
- `npm run package:mac` - Package for macOS
- `npm run package:linux` - Package for Linux
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run typecheck` - Run TypeScript type checking

## IPC Communication

The application uses a secure IPC communication pattern:

### Main Process (Node.js side)

IPC handlers are registered in `app/main/ipc-handlers.ts`:

```typescript
ipcMain.handle(IpcChannel.GET_APP_VERSION, async () => {
  return { success: true, data: app.getVersion() };
});
```

### Preload Script (Bridge)

The preload script in `app/preload/index.ts` exposes a safe API:

```typescript
const api = {
  getAppVersion: () => ipcRenderer.invoke(IpcChannel.GET_APP_VERSION),
};

contextBridge.exposeInMainWorld('electronAPI', api);
```

### Renderer Process (Browser side)

React components can use the exposed API:

```typescript
const response = await window.electronAPI.getAppVersion();
if (response.success) {
  console.log(response.data);
}
```

## Code Quality

The project enforces code quality through:

- **ESLint** - Linting for TypeScript and React
- **Prettier** - Code formatting
- **TypeScript** - Static type checking
- **Husky** - Git hooks
- **lint-staged** - Pre-commit linting

### Pre-commit Hooks

The following checks run automatically before each commit:

- ESLint on all `.ts` and `.tsx` files
- Prettier formatting
- Type checking

## CI/CD

GitHub Actions workflow runs on every push and pull request:

1. **Lint Job** - Runs ESLint and Prettier checks
2. **Type Check Job** - Runs TypeScript type checking
3. **Build Job** - Builds and packages the app for Windows, macOS, and Linux

## Configuration

### Environment Variables

The application respects `NODE_ENV`:

- `development` - Enables DevTools, verbose logging, and hot reload
- `production` - Optimized build with security hardening

### Window Configuration

Window settings can be modified in `app/shared/constants.ts`:

```typescript
export const WINDOW_CONFIG = {
  MIN_WIDTH: 1024,
  MIN_HEIGHT: 768,
  DEFAULT_WIDTH: 1280,
  DEFAULT_HEIGHT: 800,
};
```

## Security

The application follows Electron security best practices:

- ✅ Context isolation enabled
- ✅ Node integration disabled in renderer
- ✅ Sandbox enabled
- ✅ Preload scripts for secure IPC
- ✅ Content Security Policy
- ✅ No direct Node.js access in renderer

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

### Commit Guidelines

- Use clear and descriptive commit messages
- Follow conventional commits format (optional but recommended)
- Ensure all checks pass before pushing

## Troubleshooting

### Development server won't start

1. Check if port 5173 is already in use
2. Delete `node_modules` and `dist` folders, then run `npm install`
3. Ensure you're using Node.js 20.x or later

### Build fails

1. Run `npm run typecheck` to see type errors
2. Run `npm run lint` to see linting errors
3. Check that all dependencies are installed

### Electron won't launch

1. Rebuild native dependencies: `npm rebuild`
2. Clear Electron cache: Delete `~/.cache/electron` (Linux/Mac) or `%LOCALAPPDATA%\electron\Cache` (Windows)

## License

MIT

## Acknowledgments

- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [TypeScript](https://www.typescriptlang.org/)
