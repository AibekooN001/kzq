# Development Guide

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd minecraft-launcher

# Install dependencies
npm install
```

### Development Environment Setup

```bash
# Run in development mode
npm run dev
```

This will:
1. Start TypeScript compiler in watch mode for the main process
2. Start webpack dev server for the renderer on port 3000
3. Launch Electron after the build is complete

The app will automatically reload when you make changes to the source code.

## Project Structure

```
minecraft-launcher/
├── src/
│   ├── main.ts                 # Electron main process entry
│   ├── preload.ts              # IPC bridge script
│   ├── models/
│   │   └── Profile.ts          # Profile data model
│   ├── storage/
│   │   ├── ProfileStore.ts     # Profile persistence
│   │   └── migrations.ts       # Schema migrations
│   ├── skin/
│   │   └── SkinManager.ts      # Skin handling
│   ├── renderer/
│   │   ├── App.tsx             # Main React component
│   │   ├── App.css             # Global styles
│   │   ├── index.tsx           # Renderer entry
│   │   └── components/
│   │       ├── ProfileList.tsx
│   │       ├── ProfileEditor.tsx
│   │       └── SkinUploader.tsx
│   ├── __tests__/
│   │   └── Profile.test.ts     # Unit tests
│   └── types/
│       └── index.d.ts          # TypeScript definitions
├── public/
│   └── index.html              # HTML template
├── package.json
├── tsconfig.json               # TypeScript config
├── tsconfig.main.json          # Main process TS config
├── webpack.config.js           # Webpack configuration
├── jest.config.js              # Jest testing config
├── .eslintrc.json              # ESLint configuration
├── .prettierrc.json            # Prettier configuration
└── README.md
```

## Building

### Development Build

```bash
npm run build:main      # Build main process only
npm run build:renderer  # Build renderer only
npm run build           # Build both
```

### Production Build

```bash
npm run build
npm start
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage
```

## Code Style

### Linting

```bash
# Check for linting errors
npm run lint

# Fix linting errors automatically
npm run lint -- --fix
```

### Formatting

```bash
# Format code with Prettier
npm run format
```

### Pre-commit Checks

The project uses git hooks (if configured) to run linting and formatting before commits.

## Common Development Tasks

### Adding a New Component

1. Create a new file in `src/renderer/components/`:
```typescript
import React from 'react';

interface MyComponentProps {
  // Define props
}

export default function MyComponent({ }: MyComponentProps) {
  return (
    <div>
      {/* Component JSX */}
    </div>
  );
}
```

2. Import and use in `App.tsx`:
```typescript
import MyComponent from './components/MyComponent';

// In App render:
<MyComponent {...props} />
```

### Adding IPC Handlers

1. Add handler in `src/main.ts`:
```typescript
ipcMain.handle('my-event', async (event, data) => {
  // Handle the event
  return result;
});
```

2. Expose in preload bridge `src/preload.ts`:
```typescript
contextBridge.exposeInMainWorld('myAPI', {
  myEvent: (data: any) => ipcRenderer.invoke('my-event', data),
});
```

3. Use in renderer:
```typescript
await window.myAPI.myEvent(data);
```

### Adding a Model

1. Create in `src/models/`:
```typescript
export interface MyModel {
  id: string;
  // ... properties
}

export class MyClass {
  // Implementation
}
```

2. Export and use across the app

### Adding Storage

1. Create store class in `src/storage/`:
```typescript
export class MyStore {
  private store: Store;
  
  constructor() {
    this.store = new Store({ /* config */ });
  }
  
  getData() {
    return this.store.get('key');
  }
}
```

### Adding Tests

1. Create test file in `src/__tests__/`:
```typescript
describe('MyComponent', () => {
  test('should render', () => {
    // Test implementation
  });
});
```

2. Run tests:
```bash
npm test
```

## Debugging

### Using DevTools

DevTools automatically open in development mode. You can:
- Inspect React components with React DevTools
- Debug JavaScript with Chrome DevTools
- Check Network, Storage, Console tabs

### Debugging Main Process

The main process runs in the Node.js environment. You can use:
```typescript
console.log('Debug message');
```

Output will appear in the terminal running the dev server.

### Debugging Renderer

The renderer runs in the browser. Use browser DevTools (F12).

## Working with Electron Store

The application uses `electron-store` for persistent storage:

```typescript
import Store from 'electron-store';

const store = new Store();
store.set('key', value);
const value = store.get('key');
store.delete('key');
```

Data is stored at:
- macOS: `~/Library/Application Support/<app-name>`
- Windows: `%APPDATA%\<app-name>`
- Linux: `~/.config/<app-name>`

## Working with Skins

The `SkinManager` handles:
- PNG file validation
- Copying files to cache
- Generating preview thumbnails
- Cleaning up files

Example:
```typescript
const skinManager = new SkinManager(profileStore);
const result = await skinManager.uploadSkin(profileId, filePath);
```

## Migration System

To add a new data migration:

1. Add to `src/storage/migrations.ts`:
```typescript
{
  version: 2,
  migrate: (store: Store<any>) => {
    // Transform existing data
  }
}
```

2. The migration runs automatically on next startup if the schema version is older.

## Performance Tips

1. **Memoize Components**: Use `React.memo()` for expensive components
2. **Lazy Load**: Use `React.lazy()` for code splitting
3. **Debounce Input**: Debounce form input handlers
4. **Cache Skins**: Previews are cached automatically
5. **Profile Caching**: Profiles loaded at startup into memory

## Security Best Practices

1. **Context Isolation**: Enabled by default (preload only interface)
2. **No nodeIntegration**: Renderer cannot access Node.js directly
3. **Input Validation**: Validate all user inputs
4. **Path Sanitization**: Use absolute paths, validate file paths
5. **Error Messages**: Don't expose sensitive paths in errors

## Building for Distribution

### Windows
```bash
npm run build
npm run dist:win
```

### macOS
```bash
npm run build
npm run dist:mac
```

### Linux
```bash
npm run build
npm run dist:linux
```

(Note: Distribution scripts need to be added to package.json)

## Troubleshooting

### Dependencies Not Installing
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
- Clear the dist folder: `rm -rf dist`
- Rebuild: `npm run build`

### Electron Not Starting
- Check console for errors
- Ensure TypeScript is compiled: `npm run build:main`
- Verify preload script exists: `dist/preload.js`

### IPC Not Working
- Check preload script is loaded
- Verify context isolation is enabled
- Check handler names match exactly
- Look for errors in DevTools console

### Skin Upload Failing
- Verify file is valid PNG
- Check file size < 10MB
- Ensure profile exists
- Check file system permissions

## Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Jest Testing Library](https://jestjs.io/)
- [electron-store Documentation](https://github.com/sindresorhus/electron-store)

## Contributing

1. Create a new branch for features
2. Follow the code style (enforced by linting)
3. Write tests for new functionality
4. Ensure all tests pass before submitting PR
5. Update documentation as needed

## Getting Help

- Check existing issues on GitHub
- Review the Architecture and API documentation
- Check console for error messages
- Enable DevTools for debugging
