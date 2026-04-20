import { BrowserWindow } from 'electron';
import type { ProviderUsage } from './types';

let scrapeWindow: BrowserWindow | null = null;

function getScrapeWindow(): BrowserWindow {
  if (!scrapeWindow || scrapeWindow.isDestroyed()) {
    scrapeWindow = new BrowserWindow({
      show: false,
      width: 1280,
      height: 800,
      webPreferences: {
        partition: 'persist:openai',
        javascript: true,
        images: false,
      },
    });
    scrapeWindow.on('closed', () => { scrapeWindow = null; });
  }
  return scrapeWindow;
}

function parseResetsIn(text: string): string | null {
  const match = text.match(/[Rr]esets?\s+in\s+([\d]+\s*h(?:ours?)?\s*[\d]*\s*m(?:in(?:utes?)?)?|[\d]+\s*m(?:in(?:utes?)?)?|[\d]+\s*h(?:ours?)?)/i);
  if (match) return match[1].trim();

  const nextReset = text.match(/[Nn]ext\s+reset\s*[:\-]?\s*([^\n]{1,30})/i);
  if (nextReset) return nextReset[1].trim();

  return null;
}

function parsePercentage(text: string, label: string): number | null {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp(escaped + '[^\\d]*(\\d+)\\s*%', 'i'),
    new RegExp('(\\d+)\\s*%[^\\d]*' + escaped, 'i'),
    new RegExp(escaped + '[\\s\\S]{0,80}?(\\d+)\\s*(?:of\\s*100|%)', 'i'),
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}

export async function scrapeOpenAI(): Promise<ProviderUsage> {
  const win = getScrapeWindow();

  try {
    await win.loadURL('https://platform.openai.com/usage');
    await new Promise(r => setTimeout(r, 4000));

    const { text, isLoggedIn } = await win.webContents.executeJavaScript(`
      (function() {
        const url = window.location.href;
        const loggedIn = !url.includes('/auth') && !url.includes('/login') && !url.includes('/sign-in');
        const body = document.body ? document.body.innerText : '';
        return { text: body, isLoggedIn: loggedIn };
      })()
    `);

    if (!isLoggedIn) {
      return {
        provider: 'openai',
        isLoggedIn: false,
        lastFetched: new Date(),
        error: 'Not logged in',
        models: [],
        resetsIn: null,
      };
    }

    const models: Array<{ name: string; percentage: number }> = [];

    for (const label of ['gpt-4o', 'gpt-4', 'o1', 'o3', 'gpt-3.5', 'codex']) {
      const pct = parsePercentage(text, label);
      if (pct !== null) {
        const name = label.toUpperCase();
        if (!models.find(m => m.name.toLowerCase() === name.toLowerCase())) {
          models.push({ name, percentage: pct });
        }
      }
    }

    // Fall back to generic percentage extraction
    if (models.length === 0) {
      const genericMatches = text.matchAll(/([A-Za-z][A-Za-z0-9\s\-\.]+?)\s+(\d+)\s*%/g);
      for (const m of genericMatches) {
        const name = m[1].trim();
        const pct = parseInt(m[2], 10);
        if (name.length < 40 && pct >= 0 && pct <= 100) {
          models.push({ name, percentage: pct });
          if (models.length >= 4) break;
        }
      }
    }

    return {
      provider: 'openai',
      isLoggedIn: true,
      lastFetched: new Date(),
      error: null,
      models,
      resetsIn: parseResetsIn(text),
    };
  } catch (err) {
    return {
      provider: 'openai',
      isLoggedIn: false,
      lastFetched: new Date(),
      error: err instanceof Error ? err.message : 'Unknown error',
      models: [],
      resetsIn: null,
    };
  }
}
