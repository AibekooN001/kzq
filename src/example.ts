import { MinecraftManager } from './index.js';
import { join } from 'path';
import { homedir } from 'os';

async function example() {
  // Initialize the Minecraft Manager
  const manager = new MinecraftManager({
    cacheDir: join(homedir(), '.minecraft-freeplay-example'),
    maxConcurrentDownloads: 4,
    retryAttempts: 3,
    retryDelay: 1000,
    timeout: 30000
  });

  // Set up event listeners
  manager.on('progress', (progress) => {
    const percent = progress.total > 0 ? Math.round((progress.downloaded / progress.total) * 100) : 0;
    console.log(`[${progress.type}] ${progress.item}: ${progress.downloaded}/${progress.total} (${percent}%)`);
  });

  manager.on('error', (error) => {
    console.error(`[${error.type}] ${error.item}: ${error.error}`);
  });

  manager.on('install-start', ({ versionId }) => {
    console.log(`Installing version ${versionId}...`);
  });

  manager.on('install-complete', ({ versionId }) => {
    console.log(`Version ${versionId} installed successfully!`);
  });

  manager.on('launch-start', ({ config }) => {
    console.log(`Launching Minecraft ${config.version} as ${config.username}...`);
  });

  manager.on('game-output', ({ type, data }) => {
    process.stdout.write(data);
  });

  manager.on('game-exit', ({ code, signal }) => {
    console.log(`\nGame exited with code ${code}, signal ${signal}`);
  });

  manager.on('launch-error', (error) => {
    console.error('Launch error:', error);
  });

  try {
    // Initialize the manager
    await manager.initialize();
    console.log('Minecraft Manager initialized!');

    // Get available versions
    const versions = await manager.getAvailableVersions();
    console.log(`\nAvailable versions: ${versions.versions.length}`);
    console.log(`Latest release: ${versions.latest.release}`);
    console.log(`Latest snapshot: ${versions.latest.snapshot}`);

    // Create a profile for the latest release
    const profileName = 'FreePlay Player';
    const versionId = versions.latest.release;
    
    console.log(`\nCreating profile for ${profileName} with version ${versionId}...`);
    const profile = await manager.createProfile(profileName, versionId);
    console.log(`Profile created: ${profile.name} (${profile.id})`);

    // List all profiles
    const profiles = await manager.getProfiles();
    console.log(`\nTotal profiles: ${profiles.length}`);
    profiles.forEach(p => {
      console.log(`- ${p.name}: ${p.version} (${p.gameDir})`);
    });

    // Get cache information
    const cacheInfo = await manager.getCacheInfo();
    console.log(`\nCache size: ${Math.round(cacheInfo.totalSize / 1024 / 1024)}MB`);
    console.log(`- Versions: ${Math.round(cacheInfo.versionsSize / 1024 / 1024)}MB`);
    console.log(`- Libraries: ${Math.round(cacheInfo.librariesSize / 1024 / 1024)}MB`);
    console.log(`- Assets: ${Math.round(cacheInfo.assetsSize / 1024 / 1024)}MB`);

    // Install the version (this will download if not cached)
    console.log(`\nInstalling version ${versionId}...`);
    await manager.installVersion(versionId);

    // Launch the game (commented out for this example)
    // console.log('\nLaunching game...');
    // await manager.launchProfile(profile.id);
    
    // Keep the process running to see progress
    // In a real application, you would handle this differently
    console.log('\nSetup complete! Ready to play Minecraft in free-play mode.');
    console.log('To launch the game, uncomment the launch section in the example.');

  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the example if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  example().catch(console.error);
}

export { example };