interface ProfileAPI {
  getAll: () => Promise<any[]>;
  get: (id: string) => Promise<any | null>;
  create: (data: any) => Promise<any>;
  update: (id: string, updates: any) => Promise<any | null>;
  delete: (id: string) => Promise<boolean>;
  duplicate: (id: string, newName: string) => Promise<any | null>;
  setDefault: (id: string) => Promise<boolean>;
  getDefault: () => Promise<any | null>;
}

interface SkinAPI {
  upload: (profileId: string, skinFilePath: string) => Promise<any>;
  delete: (profileId: string) => Promise<boolean>;
  getPath: (profileId: string) => Promise<string | null>;
  getPreviewPath: (profileId: string) => Promise<string | null>;
  validate: (filePath: string) => Promise<{ valid: boolean; error?: string }>;
}

interface LaunchAPI {
  minecraft: (profileId: string) => Promise<any>;
}

declare global {
  interface Window {
    profileAPI: ProfileAPI;
    skinAPI: SkinAPI;
    launchAPI: LaunchAPI;
  }
}
