# Contributing to ORDA Minecraft Launcher

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Development Setup

### Prerequisites

- Node.js 20.x or later
- npm 10.x or later
- Git

### Initial Setup

1. Fork the repository on GitHub
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/orda-minecraft-launcher.git
   cd orda-minecraft-launcher
   ```
3. Add upstream remote:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/orda-minecraft-launcher.git
   ```
4. Install dependencies:
   ```bash
   npm install
   ```
5. Set up git hooks:
   ```bash
   npm run prepare
   ```

## Development Workflow

### Creating a Feature Branch

Always create a new branch for your work:

```bash
git checkout -b feature/your-feature-name
```

Branch naming conventions:

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation changes
- `refactor/` - Code refactoring
- `test/` - Adding or updating tests

### Making Changes

1. Make your changes in the appropriate directory:
   - Main process code: `app/main/`
   - Renderer code: `app/renderer/`
   - Shared code: `app/shared/`
   - Preload scripts: `app/preload/`

2. Follow the code style:
   - Run `npm run lint:fix` to auto-fix linting issues
   - Run `npm run format` to format code
   - Ensure `npm run typecheck` passes

3. Test your changes:
   - Run `npm run dev` to test in development mode
   - Run `npm run build` to ensure production build works
   - Test on multiple platforms if possible

### Committing Changes

The project uses Husky and lint-staged to enforce code quality:

1. Stage your changes:

   ```bash
   git add .
   ```

2. Commit with a descriptive message:
   ```bash
   git commit -m "Add feature X"
   ```

The pre-commit hook will automatically:

- Run ESLint and fix auto-fixable issues
- Format code with Prettier
- Abort the commit if there are errors

### Commit Message Guidelines

Write clear, concise commit messages:

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues and pull requests when relevant

Examples:

```
Add launcher profile management
Fix crash when selecting invalid Java path
Update README with installation instructions
Refactor IPC handler error handling
```

## Code Style

### TypeScript

- Use TypeScript for all new code
- Avoid `any` types when possible
- Export interfaces and types from `app/shared/types.ts`
- Use meaningful variable and function names

### React

- Use functional components with hooks
- Avoid inline styles; use CSS files
- Keep components small and focused
- Use TypeScript interfaces for props

### File Organization

- One component per file
- Group related files in directories
- Use index files for clean imports
- Keep shared code in `app/shared/`

## Testing

Currently, the project focuses on:

- Type checking with TypeScript
- Linting with ESLint
- Manual testing in development mode

Future contributions for automated testing are welcome!

## Pull Request Process

1. Update your branch with latest upstream changes:

   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. Push your changes:

   ```bash
   git push origin feature/your-feature-name
   ```

3. Create a Pull Request on GitHub:
   - Use a clear, descriptive title
   - Describe what changes you made and why
   - Reference any related issues
   - Include screenshots for UI changes
   - Ensure all CI checks pass

4. Respond to feedback:
   - Address review comments
   - Push additional commits as needed
   - Request re-review when ready

### Pull Request Checklist

- [ ] Code follows the project style
- [ ] All linting and type checks pass
- [ ] Build succeeds without errors
- [ ] Changes have been tested locally
- [ ] Documentation has been updated
- [ ] Commit messages are clear

## Adding New IPC Channels

When adding new IPC communication:

1. Define the channel in `app/shared/types.ts`:

   ```typescript
   export enum IpcChannel {
     YOUR_NEW_CHANNEL = 'your:new-channel',
   }
   ```

2. Add handler in `app/main/ipc-handlers.ts`:

   ```typescript
   ipcMain.handle(IpcChannel.YOUR_NEW_CHANNEL, async () => {
     return { success: true, data: 'result' };
   });
   ```

3. Expose in preload script `app/preload/index.ts`:

   ```typescript
   const api = {
     yourNewMethod: () => ipcRenderer.invoke(IpcChannel.YOUR_NEW_CHANNEL),
   };
   ```

4. Use in renderer:
   ```typescript
   const response = await window.electronAPI.yourNewMethod();
   ```

## Project Architecture

### Multi-Process Architecture

Electron uses multiple processes:

- **Main Process** (`app/main/`): Node.js process managing app lifecycle
- **Renderer Process** (`app/renderer/`): Browser process displaying UI
- **Preload Script** (`app/preload/`): Bridge between main and renderer

### Security Model

- Main process has full Node.js access
- Renderer runs in sandboxed browser environment
- Communication happens only through IPC
- Preload script exposes safe API to renderer

### Build Pipeline

1. TypeScript compilation (`tsc`)
2. Vite bundling for renderer
3. electron-builder packaging

## Reporting Issues

### Bug Reports

Include:

- Clear description of the bug
- Steps to reproduce
- Expected vs. actual behavior
- System information (OS, Node version)
- Error messages and stack traces
- Screenshots if applicable

### Feature Requests

Include:

- Clear description of the feature
- Use cases and benefits
- Potential implementation approach
- Mockups or examples if applicable

## Code Review

All contributions go through code review:

- Be patient and respectful
- Respond to feedback constructively
- Ask questions if something is unclear
- Learn from the review process

## Getting Help

- Check existing issues and pull requests
- Read the documentation in README.md
- Ask questions in pull request comments

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
