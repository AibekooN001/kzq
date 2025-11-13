import { v4 as uuidv4 } from 'uuid';

export interface ProfileSettings {
  jvmOptions: string;
  resolution: {
    width: number;
    height: number;
  };
  gameDirectory?: string;
  javaPath?: string;
}

export interface SkinMetadata {
  path?: string;
  fileName?: string;
  lastUpdated?: number;
}

export class Profile {
  id: string;
  name: string;
  gameVersion: string;
  settings: ProfileSettings;
  skin?: SkinMetadata;
  createdAt: number;
  updatedAt: number;

  constructor(
    name: string,
    gameVersion: string,
    settings: ProfileSettings,
    id?: string,
    skin?: SkinMetadata,
    createdAt?: number
  ) {
    this.id = id || uuidv4();
    this.name = name;
    this.gameVersion = gameVersion;
    this.settings = settings;
    this.skin = skin;
    this.createdAt = createdAt || Date.now();
    this.updatedAt = Date.now();
  }

  static getDefaults(): ProfileSettings {
    return {
      jvmOptions: '-Xmx2G -Xms1G',
      resolution: {
        width: 1024,
        height: 768,
      },
    };
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      gameVersion: this.gameVersion,
      settings: this.settings,
      skin: this.skin,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromJSON(data: any): Profile {
    return new Profile(
      data.name,
      data.gameVersion,
      data.settings,
      data.id,
      data.skin,
      data.createdAt
    );
  }
}
