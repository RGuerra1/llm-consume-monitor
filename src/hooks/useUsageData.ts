import { useState, useEffect } from 'react';
import type { UsageData } from '../types/usage';

// Stub data shown when running in browser (no Electron IPC)
const STUB: UsageData = {
  claude: {
    provider: 'claude',
    isLoggedIn: true,
    lastFetched: new Date(Date.now() - 30_000),
    error: null,
    models: [
      { name: 'All models', percentage: 78 },
      { name: 'Claude Sonnet', percentage: 42 },
    ],
    resetsIn: '4h 23m',
  },
  openai: {
    provider: 'openai',
    isLoggedIn: true,
    lastFetched: new Date(Date.now() - 30_000),
    error: null,
    models: [
      { name: 'GPT-4o', percentage: 67 },
      { name: 'o1', percentage: 28 },
    ],
    resetsIn: '2h 15m',
  },
  timestamp: new Date(),
};

export function useUsageData() {
  const [data, setData] = useState<UsageData>(STUB);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    if (!window.api) return;

    const unsub = window.api.onUsageUpdate((incoming) => {
      setData(incoming);
      setLastUpdate(new Date());
    });

    return unsub;
  }, []);

  const refresh = () => window.api?.requestRefresh();
  const login = (provider: 'claude' | 'openai') => window.api?.requestLogin(provider);

  return { data, lastUpdate, refresh, login };
}
