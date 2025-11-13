const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying project setup...\n');

const checks = [
  {
    name: 'package.json exists',
    check: () => fs.existsSync('package.json'),
  },
  {
    name: 'node_modules installed',
    check: () => fs.existsSync('node_modules'),
  },
  {
    name: 'Main process source exists',
    check: () =>
      fs.existsSync('app/main/index.ts') &&
      fs.existsSync('app/main/window.ts') &&
      fs.existsSync('app/main/config.ts') &&
      fs.existsSync('app/main/ipc-handlers.ts'),
  },
  {
    name: 'Renderer source exists',
    check: () =>
      fs.existsSync('app/renderer/src/App.tsx') &&
      fs.existsSync('app/renderer/src/main.tsx') &&
      fs.existsSync('app/renderer/index.html'),
  },
  {
    name: 'Preload script exists',
    check: () => fs.existsSync('app/preload/index.ts'),
  },
  {
    name: 'Shared utilities exist',
    check: () =>
      fs.existsSync('app/shared/types.ts') && fs.existsSync('app/shared/constants.ts'),
  },
  {
    name: 'TypeScript configs exist',
    check: () =>
      fs.existsSync('tsconfig.json') &&
      fs.existsSync('tsconfig.main.json') &&
      fs.existsSync('tsconfig.renderer.json'),
  },
  {
    name: 'ESLint config exists',
    check: () => fs.existsSync('.eslintrc.js'),
  },
  {
    name: 'Prettier config exists',
    check: () => fs.existsSync('.prettierrc'),
  },
  {
    name: 'Git hooks installed',
    check: () => fs.existsSync('.husky/pre-commit'),
  },
  {
    name: 'CI workflow exists',
    check: () => fs.existsSync('.github/workflows/ci.yml'),
  },
  {
    name: 'Documentation exists',
    check: () =>
      fs.existsSync('README.md') &&
      fs.existsSync('CONTRIBUTING.md') &&
      fs.existsSync('QUICK_START.md'),
  },
  {
    name: 'Development script exists',
    check: () => fs.existsSync('scripts/dev.js'),
  },
  {
    name: 'Vite config exists',
    check: () => fs.existsSync('vite.config.ts'),
  },
  {
    name: '.gitignore exists',
    check: () => fs.existsSync('.gitignore'),
  },
];

let passed = 0;
let failed = 0;

checks.forEach((test) => {
  try {
    if (test.check()) {
      console.log(`✅ ${test.name}`);
      passed++;
    } else {
      console.log(`❌ ${test.name}`);
      failed++;
    }
  } catch (error) {
    console.log(`❌ ${test.name} - Error: ${error.message}`);
    failed++;
  }
});

console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);

if (failed === 0) {
  console.log('🎉 Project setup is complete!\n');
  console.log('Next steps:');
  console.log('  1. Run "npm run dev" to start development');
  console.log('  2. Run "npm run build" to build for production');
  console.log('  3. Run "npm run package" to create distributable packages\n');
  process.exit(0);
} else {
  console.log('❗ Some checks failed. Please review the errors above.\n');
  process.exit(1);
}
