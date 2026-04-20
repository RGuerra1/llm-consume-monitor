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
        partition: 'persist:claude',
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

  const dateMatch = text.match(/[Rr]esets?\s+(?:on\s+)?([A-Za-z]+\s+\d+)/i);
  if (dateMatch) return dateMatch[1].trim();

  return null;
}

function parsePercentage(text: string, label: string): number | null {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp(escaped + '[^\\d]*(\\d+)\\s*%', 'i'),
    new RegExp('(\\d+)\\s*%[^\\d]*' + escaped, 'i'),
    new RegExp(escaped + '[\\s\\S]{0,50}?(\\d+)\\s*(?:of\\s*100|%)', 'i'),
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}

export async function scrapeClaude(): Promise<ProviderUsage> {
  const win = getScrapeWindow();

  try {
    await win.loadURL('https://claude.ai/settings/usage');
    // Wait for dynamic content to render
    await new Promise(r => setTimeout(r, 4000));

    const { text, isLoggedIn } = await win.webContents.executeJavaScript(`
      (function() {
        const url = window.location.href;
        const loggedIn = !url.includes('/login') && !url.includes('/sign-in');
        const body = document.body ? document.body.innerText : '';
        return { text: body, isLoggedIn: loggedIn };
      })()
    `);

    if (!isLoggedIn) {
      return {
        provider: 'claude',
        isLoggedIn: false,
        lastFetched: new Date(),
        error: 'Not logged in',
        models: [],
        resetsIn: null,
      };
    }

    const models = [];

    const allPct = parsePercentage(text, 'All models');
    if (allPct !== null) models.push({ name: 'All models', percentage: allPct });

    for (const label of ['claude-sonnet', 'sonnet', 'claude-opus', 'opus', 'haiku', 'claude-haiku']) {
      const pct = parsePercentage(text, label);
      if (pct !== null) {
        const name = label.charAt(0).toUpperCase() + label.slice(1);
        if (!models.find(m => m.name.toLowerCase() === name.toLowerCase())) {
          models.push({ name, percentage: pct });
        }
      }
    }

    // If still no models parsed, look for any percentage patterns near usage keywords
    if (models.length === 0) {
      const genericMatches = text.matchAll(/([A-Za-z][A-Za-z\s\-]+?)\s+(\d+)\s*%/g);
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
      provider: 'claude',
      isLoggedIn: true,
      lastFetched: new Date(),
      error: null,
      models,
      resetsIn: parseResetsIn(text),
    };
  } catch (err) {
    return {
      provider: 'claude',
      isLoggedIn: false,
      lastFetched: new Date(),
      error: err instanceof Error ? err.message : 'Unknown error',
      models: [],
      resetsIn: null,
    };
  }
}
