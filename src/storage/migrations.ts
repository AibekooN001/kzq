import Store from 'electron-store';

export interface Migration {
  version: number;
  migrate: (store: Store<any>) => void;
}

const SCHEMA_VERSION_KEY = '__schemaVersion__';
const CURRENT_VERSION = 1;

const migrations: Migration[] = [
  {
    version: 1,
    migrate: (store: Store<any>) => {
      const profiles = store.get('profiles', {});
      if (profiles && typeof profiles === 'object') {
        for (const profileId in profiles) {
          const profile = profiles[profileId];
          if (!profile.id) {
            profile.id = profileId;
          }
          if (!profile.createdAt) {
            profile.createdAt = Date.now();
          }
          if (!profile.updatedAt) {
            profile.updatedAt = Date.now();
          }
          profiles[profileId] = profile;
        }
        store.set('profiles', profiles);
      }
    },
  },
];

export class MigrationManager {
  static getCurrentVersion(store: Store<any>): number {
    return store.get(SCHEMA_VERSION_KEY, 0);
  }

  static runMigrations(store: Store<any>): void {
    let currentVersion = this.getCurrentVersion(store);

    for (const migration of migrations) {
      if (migration.version > currentVersion) {
        console.log(`Running migration to version ${migration.version}`);
        try {
          migration.migrate(store);
          currentVersion = migration.version;
          store.set(SCHEMA_VERSION_KEY, currentVersion);
        } catch (error) {
          console.error(`Migration to version ${migration.version} failed:`, error);
          throw error;
        }
      }
    }
  }

  static addMigration(migration: Migration): void {
    const index = migrations.findIndex((m) => m.version === migration.version);
    if (index >= 0) {
      migrations[index] = migration;
    } else {
      migrations.push(migration);
      migrations.sort((a, b) => a.version - b.version);
    }
  }
}
