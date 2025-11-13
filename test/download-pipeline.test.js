import { MinecraftManager } from '../dist/index.js';
import { join } from 'path';
import { homedir } from 'os';

async function testDownloadPipeline() {
  console.log('🧪 Testing Download Pipeline...');
  
  const manager = new MinecraftManager({
    cacheDir: join(homedir(), '.minecraft-freeplay-test'),
    maxConcurrentDownloads: 2
  });

  let progressEvents = 0;
  let installComplete = false;

  manager.on('progress', (progress) => {
    progressEvents++;
    if (progressEvents % 10 === 0) {
      console.log(`✅ Progress event ${progressEvents}: ${progress.type} - ${progress.item}`);
    }
  });

  manager.on('install-complete', ({ versionId }) => {
    installComplete = true;
    console.log(`✅ Installation completed for version ${versionId}`);
  });

  manager.on('error', (error) => {
    if (error.retryable) {
      console.log(`⚠️ Retryable error: ${error.item} - ${error.error}`);
    } else {
      console.log(`❌ Non-retryable error: ${error.item} - ${error.error}`);
    }
  });

  try {
    await manager.initialize();
    console.log('✅ Manager initialized');

    const versions = await manager.getAvailableVersions();
    console.log(`✅ Found ${versions.versions.length} versions`);
    console.log(`✅ Latest release: ${versions.latest.release}`);

    const profile = await manager.createProfile('Test Player', versions.latest.release);
    console.log(`✅ Created profile: ${profile.name}`);

    await manager.installVersion(profile.version);
    console.log(`✅ Version ${profile.version} installed`);

    const cacheInfo = await manager.getCacheInfo();
    console.log(`✅ Cache size: ${Math.round(cacheInfo.totalSize / 1024 / 1024)}MB`);

    const validation = await manager.validateCache();
    console.log(`✅ Cache validation: ${validation.validFiles}/${validation.totalFiles} valid`);

    if (progressEvents > 0 && installComplete) {
      console.log('🎉 All tests passed! Download pipeline is working correctly.');
    } else {
      console.log('❌ Some tests failed');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDownloadPipeline();