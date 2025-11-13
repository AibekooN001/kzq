# Quick Start Guide

Get up and running with the ORDA Minecraft Launcher in minutes.

## Prerequisites

- Node.js 20.x or later
- npm 10.x or later
- Git

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd orda-minecraft-launcher

# Install dependencies
npm install
```

## Development

```bash
# Start the development server
npm run dev
```

This will:

1. Start Vite dev server on http://localhost:5173
2. Compile the main process with TypeScript
3. Launch Electron with hot reload
4. Open DevTools automatically

The app will automatically reload when you make changes to:

- Renderer code (React components, CSS) - instant hot reload
- Main process code - app restarts automatically

## Building

```bash
# Build for production
npm run build

# Package for all platforms
npm run package

# Package for specific platform
npm run package:win    # Windows
npm run package:mac    # macOS
npm run package:linux  # Linux
```

Build artifacts will be in `dist/packaged/`.

## Code Quality

```bash
# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Check formatting
npm run format:check

# Format code
npm run format

# Type checking
npm run typecheck
```

## Project Structure

```
app/
├── main/       - Electron main process (Node.js)
├── renderer/   - React application (Browser)
├── preload/    - Secure IPC bridge
└── shared/     - Shared types and utilities
```

## Next Steps

- Read the [README.md](README.md) for detailed documentation
- Check [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines
- Explore the [app/](app/) directory to understand the codebase

## Common Issues

### Port 5173 already in use

Stop any other Vite dev servers or change the port in `vite.config.ts`.

### Build fails

1. Run `npm run typecheck` to see type errors
2. Run `npm run lint` to see linting errors
3. Delete `node_modules` and run `npm install` again

### Electron won't start

1. Check that the build completed successfully
2. Look for errors in the terminal
3. Try deleting `dist/` and running `npm run build` again

## Need Help?

- Check the [README.md](README.md) for more information
- Read the [CONTRIBUTING.md](CONTRIBUTING.md) guide
- Open an issue on GitHub
