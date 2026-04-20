import { contextBridge, ipcRenderer } from 'electron';
import type { UsageData, AppSettings } from './scrapers/types';

contextBridge.exposeInMainWorld('api', {
  onUsageUpdate: (cb: (data: UsageData) => void) => {
    const listener = (_: unknown, data: UsageData) => cb(data);
    ipcRenderer.on('usage-update', listener);
    return () => ipcRenderer.removeListener('usage-update', listener);
  },

  requestRefresh: () => ipcRenderer.send('refresh'),

  requestLogin: (provider: 'claude' | 'openai') =>
    ipcRenderer.send('login', provider),

  getSettings: (): Promise<AppSettings> =>
    ipcRenderer.invoke('get-settings'),

  setSettings: (settings: Partial<AppSettings>): Promise<AppSettings> =>
    ipcRenderer.invoke('set-settings', settings),
});
