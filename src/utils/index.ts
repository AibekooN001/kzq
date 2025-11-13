import { createHash } from 'crypto';
import { createReadStream, createWriteStream, promises as fs } from 'fs';
import { join } from 'path';
import { pipeline } from 'stream/promises';

export class ChecksumError extends Error {
  constructor(expected: string, actual: string) {
    super(`Checksum mismatch: expected ${expected}, got ${actual}`);
    this.name = 'ChecksumError';
  }
}

export async function calculateSHA1(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha1');
    const stream = createReadStream(filePath);
    
    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

export async function verifyChecksum(filePath: string, expectedSHA1: string): Promise<void> {
  const actualSHA1 = await calculateSHA1(filePath);
  if (actualSHA1 !== expectedSHA1) {
    throw new ChecksumError(expectedSHA1, actualSHA1);
  }
}

export async function downloadWithProgress(
  url: string,
  filePath: string,
  expectedSHA1?: string,
  onProgress?: (downloaded: number, total: number) => void
): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const total = parseInt(response.headers.get('content-length') || '0');
  let downloaded = 0;

  await ensureDirectoryExists(filePath);

  const writer = createWriteStream(filePath);
  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error('No response body');
  }

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      downloaded += value.length;
      writer.write(value);
      
      if (onProgress) {
        onProgress(downloaded, total);
      }
    }
  } finally {
    writer.end();
    reader.releaseLock();
  }

  if (expectedSHA1) {
    await verifyChecksum(filePath, expectedSHA1);
  }
}

export async function ensureDirectoryExists(filePath: string): Promise<void> {
  const dir = filePath.substring(0, filePath.lastIndexOf('/'));
  await fs.mkdir(dir, { recursive: true });
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function getFileSize(filePath: string): Promise<number> {
  const stats = await fs.stat(filePath);
  return stats.size;
}

export function getAssetPath(hash: string): string {
  return `${hash.substring(0, 2)}/${hash}`;
}

export function parseMavenCoordinate(coord: string): {
  group: string;
  artifact: string;
  version: string;
  classifier?: string;
} {
  const parts = coord.split(':');
  if (parts.length < 3) {
    throw new Error(`Invalid Maven coordinate: ${coord}`);
  }

  return {
    group: parts[0],
    artifact: parts[1],
    version: parts[2],
    classifier: parts[3]
  };
}

export function getLibraryPath(coord: string): string {
  const { group, artifact, version, classifier } = parseMavenCoordinate(coord);
  const groupPath = group.replace(/\./g, '/');
  const filename = classifier 
    ? `${artifact}-${version}-${classifier}.jar`
    : `${artifact}-${version}.jar`;
  
  return `${groupPath}/${artifact}/${version}/${filename}`;
}

export function generateOfflineUUID(username: string): string {
  const hash = createHash('md5').update(`OfflinePlayer:${username}`).digest('hex');
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

export function getCurrentPlatform(): 'windows' | 'macos' | 'linux' {
  const platform = process.platform;
  if (platform === 'win32') return 'windows';
  if (platform === 'darwin') return 'macos';
  return 'linux';
}

export function getCurrentArch(): 'x86' | 'x64' | 'arm64' {
  const arch = process.arch;
  if (arch === 'ia32') return 'x86';
  if (arch === 'x64') return 'x64';
  if (arch === 'arm64') return 'arm64';
  return 'x64'; // fallback
}