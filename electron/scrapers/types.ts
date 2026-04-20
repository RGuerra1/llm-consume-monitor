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

export const DEFAULT_SETTINGS: AppSettings = {
  refreshIntervalMs: 60_000,
  launchAtLogin: false,
  showNotifications: true,
  warningThreshold: 80,
};
