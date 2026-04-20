export interface ModelUsage {
  name: string;
  percentage: number;
  details?: string;
}

export interface ProviderUsage {
  provider: 'claude' | 'openai';
  isLoggedIn: boolean;
  lastFetched: Date | null;
  error: string | null;
  models: ModelUsage[];
  resetsIn: string | null;
}

export interface UsageData {
  claude: ProviderUsage;
  openai: ProviderUsage;
  timestamp: Date;
}

export interface AppSettings {
  refreshIntervalMs: number;
  launchAtLogin: boolean;
  showNotifications: boolean;
  warningThreshold: number;
}

// Extend window with the IPC API exposed by preload
declare global {
  interface Window {
    api: {
      onUsageUpdate: (cb: (data: UsageData) => void) => () => void;
      requestRefresh: () => void;
      requestLogin: (provider: 'claude' | 'openai') => void;
      getSettings: () => Promise<AppSettings>;
      setSettings: (s: Partial<AppSettings>) => Promise<AppSettings>;
    };
  }
}
