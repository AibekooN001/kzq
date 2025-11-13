const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');

process.env.NODE_ENV = 'development';

let electronProcess = null;

async function startVite() {
  console.log('Starting Vite dev server...');
  const vite = spawn('npx', ['vite'], {
    stdio: 'inherit',
    shell: true,
    cwd: process.cwd(),
  });

  vite.on('error', (err) => {
    console.error('Failed to start Vite:', err);
    process.exit(1);
  });

  await waitOn({
    resources: ['http://localhost:5173'],
    timeout: 30000,
  });

  console.log('Vite dev server is ready');
}

function buildMain() {
  console.log('Building main process...');
  return new Promise((resolve, reject) => {
    const tsc = spawn('npx', ['tsc', '-p', 'tsconfig.main.json'], {
      stdio: 'inherit',
      shell: true,
    });

    tsc.on('close', (code) => {
      if (code === 0) {
        console.log('Main process built successfully');
        resolve();
      } else {
        reject(new Error(`Main process build failed with code ${code}`));
      }
    });

    tsc.on('error', (err) => {
      reject(err);
    });
  });
}

function watchMain() {
  console.log('Watching main process...');
  const tsc = spawn('npx', ['tsc', '-p', 'tsconfig.main.json', '--watch', '--preserveWatchOutput'], {
    stdio: 'pipe',
    shell: true,
  });

  tsc.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(output);
    
    if (output.includes('Found 0 errors')) {
      if (electronProcess) {
        console.log('Restarting Electron...');
        electronProcess.kill();
      }
      startElectron();
    }
  });

  tsc.on('error', (err) => {
    console.error('Failed to watch main process:', err);
  });
}

function startElectron() {
  console.log('Starting Electron...');
  electronProcess = spawn('npx', ['electron', '.'], {
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      NODE_ENV: 'development',
    },
  });

  electronProcess.on('close', () => {
    if (!electronProcess.killed) {
      process.exit(0);
    }
  });

  electronProcess.on('error', (err) => {
    console.error('Failed to start Electron:', err);
  });
}

async function main() {
  try {
    await startVite();
    await buildMain();
    watchMain();
    startElectron();
  } catch (error) {
    console.error('Development startup failed:', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  console.log('Shutting down...');
  if (electronProcess) {
    electronProcess.kill();
  }
  process.exit(0);
});

main();
