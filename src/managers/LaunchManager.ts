import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import { join } from 'path';
import { LaunchConfig, VersionInfo, Profile } from '../types/index.js';
import { generateOfflineUUID, getCurrentPlatform, getCurrentArch } from '../utils/index.js';
import { promises as fs } from 'fs';

export class LaunchManager extends EventEmitter {
  private activeProcess: ChildProcess | null = null;

  async createLaunchConfig(
    versionInfo: VersionInfo,
    profile: Profile,
    cacheDir: string,
    librariesDir: string,
    assetsDir: string
  ): Promise<LaunchConfig> {
    const platform = getCurrentPlatform();
    const arch = getCurrentArch();
    
    // Generate offline UUID if not provided
    const uuid = generateOfflineUUID(profile.name);
    
    // Build classpath
    const classpath = await this.buildClasspath(versionInfo, profile, cacheDir, librariesDir);
    
    // Generate JVM arguments
    const jvmArgs = this.generateJVMArgs(versionInfo, platform, arch, cacheDir, assetsDir);
    
    // Generate game arguments
    const gameArgs = this.generateGameArgs(versionInfo, profile, uuid);
    
    return {
      version: versionInfo.id,
      username: profile.name,
      uuid,
      accessToken: 'offline', // Free-play mode
      userType: 'legacy',
      gameDir: profile.gameDir,
      assetsDir,
      resourcePackDir: join(profile.gameDir, 'resourcepacks'),
      dataDir: join(profile.gameDir, 'data'),
      gameArgs,
      jvmArgs,
      mainClass: versionInfo.mainClass,
      classpath,
      width: profile.width || 854,
      height: profile.height || 480,
      fullscreen: profile.fullscreen || false,
      demo: false,
      customResolution: !!(profile.width && profile.height)
    };
  }

  async launchGame(config: LaunchConfig): Promise<ChildProcess> {
    // Ensure game directory exists
    await this.ensureDirectoryExists(config.gameDir);
    await this.ensureDirectoryExists(config.resourcePackDir);
    await this.ensureDirectoryExists(config.dataDir);
    
    // Create options.txt if it doesn't exist
    await this.createOptionsFile(config);
    
    // Prepare launch command
    const javaExecutable = this.getJavaExecutable();
    const classpathSeparator = process.platform === 'win32' ? ';' : ':';
    const args = [
      ...config.jvmArgs,
      '-cp',
      config.classpath.join(classpathSeparator),
      config.mainClass,
      ...config.gameArgs
    ];

    this.emit('launch-start', { config });

    // Launch the game process
    const gameProcess = spawn(javaExecutable, args, {
      cwd: config.gameDir,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        APPDATA: process.platform === 'win32' ? process.env.APPDATA : config.gameDir,
        HOME: process.platform !== 'win32' ? process.env.HOME : config.gameDir,
        _JAVA_OPTIONS: undefined // Clear any existing Java options
      }
    });

    this.activeProcess = gameProcess;

    // Handle process output
    gameProcess.stdout?.on('data', (data: Buffer) => {
      const output = data.toString();
      this.emit('game-output', { type: 'stdout', data: output });
    });

    gameProcess.stderr?.on('data', (data: Buffer) => {
      const output = data.toString();
      this.emit('game-output', { type: 'stderr', data: output });
    });

    // Handle process exit
    gameProcess.on('close', (code: number | null, signal: string | null) => {
      this.activeProcess = null;
      this.emit('game-exit', { code, signal });
    });

    // Handle process error
    gameProcess.on('error', (error: Error) => {
      this.activeProcess = null;
      this.emit('launch-error', error);
    });

    return gameProcess;
  }

  stopGame(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.activeProcess) {
        resolve();
        return;
      }

      const gameProcess = this.activeProcess;
      
      // Set up timeout to force kill if graceful shutdown fails
      const timeout = setTimeout(() => {
        if (!gameProcess.killed) {
          gameProcess.kill('SIGKILL');
        }
      }, 5000);

      gameProcess.on('close', () => {
        clearTimeout(timeout);
        resolve();
      });

      // Try graceful shutdown first
      gameProcess.kill('SIGTERM');
    });
  }

  isGameRunning(): boolean {
    return this.activeProcess !== null && !this.activeProcess.killed;
  }

  private async buildClasspath(
    versionInfo: VersionInfo,
    profile: Profile,
    cacheDir: string,
    librariesDir: string
  ): Promise<string[]> {
    const classpath: string[] = [];
    
    // Add client jar
    const clientJar = join(cacheDir, 'versions', versionInfo.id, 'client.jar');
    classpath.push(clientJar);
    
    // Add libraries
    for (const library of versionInfo.libraries) {
      if (this.isLibraryRequired(library)) {
        const artifact = library.downloads.artifact;
        const libraryPath = join(librariesDir, artifact.path);
        classpath.push(libraryPath);
      }
    }
    
    return classpath;
  }

  private generateJVMArgs(
    versionInfo: VersionInfo,
    platform: string,
    arch: string,
    cacheDir: string,
    assetsDir: string
  ): string[] {
    const args: string[] = [];
    
    // Default JVM arguments
    args.push('-XX:+UseG1GC');
    args.push('-XX:+ParallelRefProcEnabled');
    args.push('-XX:MaxGCPauseMillis=200');
    args.push('-XX:+UnlockExperimentalVMOptions');
    args.push('-XX:+DisableExplicitGC');
    args.push('-XX:+AlwaysPreTouch');
    args.push('-XX:G1NewSizePercent=30');
    args.push('-XX:G1MaxNewSizePercent=40');
    args.push('-XX:G1HeapRegionSize=8M');
    args.push('-XX:G1ReservePercent=20');
    args.push('-XX:G1HeapWastePercent=5');
    args.push('-XX:G1MixedGCCountTarget=4');
    args.push('-XX:InitiatingHeapOccupancyPercent=15');
    args.push('-XX:G1MixedGCLiveThresholdPercent=90');
    args.push('-XX:G1RSetUpdatingPauseTimePercent=5');
    args.push('-XX:SurvivorRatio=32');
    args.push('-XX:+PerfDisableSharedMem');
    args.push('-XX:MaxTenuringThreshold=1');
    
    // Memory settings
    const maxMemory = this.getOptimalMaxMemory();
    args.push(`-Xmx${maxMemory}M`);
    args.push('-Xms128M');
    
    // Platform-specific arguments
    if (platform === 'windows') {
      args.push('-XX:HeapDumpPath=MojangTricksIntelDriversForPerformance_javaw.exe_minecraft.exe.heapdump');
    } else if (platform === 'macos') {
      args.push('-XstartOnFirstThread');
      args.push('-Djava.awt.headless=true');
    }
    
    // Add custom JVM arguments from version info
    if (versionInfo.arguments?.jvm) {
      args.push(...this.processArguments(versionInfo.arguments.jvm));
    }
    
    // Add logging configuration
    if (versionInfo.logging?.client) {
      const loggingConfig = versionInfo.logging.client;
      const loggingPath = join(cacheDir, 'assets', 'log_configs', `${loggingConfig.file.id}.xml`);
      args.push(loggingConfig.argument.replace('${path}', loggingPath));
    }
    
    return args;
  }

  private generateGameArgs(versionInfo: VersionInfo, profile: Profile, uuid: string): string[] {
    const args: string[] = [];
    
    // Add custom game arguments from version info
    if (versionInfo.arguments?.game) {
      args.push(...this.processArguments(versionInfo.arguments.game));
    } else if (versionInfo.minecraftArguments) {
      args.push(...versionInfo.minecraftArguments.split(' '));
    }
    
    // Replace placeholders
    const processedArgs = args.map(arg => 
      arg
        .replace(/\${auth_player_name}/g, profile.name)
        .replace(/\${auth_uuid}/g, uuid)
        .replace(/\${auth_access_token}/g, 'offline')
        .replace(/\${user_type}/g, 'legacy')
        .replace(/\${version_name}/g, versionInfo.id)
        .replace(/\${game_directory}/g, profile.gameDir)
        .replace(/\${assets_root}/g, join(profile.gameDir, 'assets'))
        .replace(/\${game_assets}/g, join(profile.gameDir, 'assets'))
        .replace(/\${assets_index_name}/g, versionInfo.assets)
        .replace(/\${user_properties}/g, '{}')
        .replace(/\${resolution_width}/g, String(profile.width || 854))
        .replace(/\${resolution_height}/g, String(profile.height || 480))
    );
    
    return processedArgs;
  }

  private processArguments(argsArray: (string | string[])[]): string[] {
    const processed: string[] = [];
    
    for (const arg of argsArray) {
      if (typeof arg === 'string') {
        processed.push(arg);
      } else if (Array.isArray(arg)) {
        // Handle conditional arguments
        // For simplicity, we'll include all arguments for now
        // In a full implementation, this would handle the conditions properly
        processed.push(...arg);
      }
    }
    
    return processed;
  }

  private isLibraryRequired(library: any): boolean {
    if (!library.rules) {
      return true;
    }

    const platform = getCurrentPlatform();
    let allowed = false;

    for (const rule of library.rules) {
      if (this.matchesRule(rule, platform)) {
        allowed = rule.action === 'allow';
      }
    }

    return allowed;
  }

  private matchesRule(rule: any, platform: string): boolean {
    if (rule.os) {
      if (rule.os.name && rule.os.name !== platform) {
        return false;
      }
      if (rule.os.arch && rule.os.arch !== process.arch) {
        return false;
      }
    }
    return true;
  }

  private getJavaExecutable(): string {
    // In a real implementation, this would find or download the appropriate Java version
    // For now, we'll assume 'java' is in PATH
    return 'java';
  }

  private getOptimalMaxMemory(): number {
    const totalMemory = require('os').totalmem();
    const freeMemory = require('os').freemem();
    const availableMemory = freeMemory + (totalMemory * 0.3); // Assume we can use up to 30% of total memory
    
    // Return memory in MB, capped at 4GB
    return Math.min(Math.floor(availableMemory / (1024 * 1024)), 4096);
  }

  private async createOptionsFile(config: LaunchConfig): Promise<void> {
    const optionsPath = join(config.gameDir, 'options.txt');
    
    try {
      await fs.access(optionsPath);
      // File already exists, don't overwrite
    } catch {
      // Create default options file
      const defaultOptions = [
        `version:${config.version}`,
        `autoJump:false`,
        `autoSuggestions:true`,
        `chatColors:true`,
        `chatLinks:true`,
        `chatLinksPrompt:true`,
        `enableVsync:true`,
        `entityShadows:true`,
        `forceUnicodeFont:false`,
        `discrete_mouse_scroll:false`,
        `invertYMouse:false`,
        `realmsNotifications:true`,
        `reducedDebugInfo:false`,
        `showSubtitles:false`,
        `touchscreen:false`,
        `fullscreen:${config.fullscreen}`,
        `bobView:true`,
        `toggleCrouch:false`,
        `toggleSprint:false`,
        `mouseSensitivity:0.5`,
        `fov:0.0`,
        `screenEffectScale:1.0`,
        `fovEffectScale:1.0`,
        `gamma:0.0`,
        `renderDistance:12`,
        `simulationDistance:12`,
        `entityDistanceScaling:1.0`,
        `guiScale:0`,
        `particles:0`,
        `maxFps:120`,
        `difficulty:2`,
        `graphicsMode:fancy`,
        `ao:2`,
        `prioritizeChunkUpdates:0`,
        `biomeBlendRadius:2`,
        `renderClouds:true`,
        `lang:en_us`
      ];
      
      await fs.writeFile(optionsPath, defaultOptions.join('\n'), 'utf-8');
    }
  }

  private async ensureDirectoryExists(dir: string): Promise<void> {
    await fs.mkdir(dir, { recursive: true });
  }
}