import Store from 'electron-store';
import { AppSettings, DEFAULT_SETTINGS } from './scrapers/types';

const store = new Store<AppSettings>({
  defaults: DEFAULT_SETTINGS,
  name: 'claude-codex-bar-settings',
});

export function getSettings(): AppSettings {
  return {
    refreshIntervalMs: store.get('refreshIntervalMs'),
    launchAtLogin: store.get('launchAtLogin'),
    showNotifications: store.get('showNotifications'),
    warningThreshold: store.get('warningThreshold'),
  };
}

export function setSettings(settings: Partial<AppSettings>): AppSettings {
  if (settings.refreshIntervalMs !== undefined)
    store.set('refreshIntervalMs', settings.refreshIntervalMs);
  if (settings.launchAtLogin !== undefined)
    store.set('launchAtLogin', settings.launchAtLogin);
  if (settings.showNotifications !== undefined)
    store.set('showNotifications', settings.showNotifications);
  if (settings.warningThreshold !== undefined)
    store.set('warningThreshold', settings.warningThreshold);
  return getSettings();
}
