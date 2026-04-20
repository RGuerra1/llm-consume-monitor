import { BrowserWindow, Notification } from 'electron';
import { scrapeClaude } from './scrapers/claude';
import { scrapeOpenAI } from './scrapers/openai';
import { buildTrayTitle } from './tray';
import { getSettings } from './store';
import type { UsageData, ProviderUsage } from './scrapers/types';
import { Tray } from 'electron';

export class UsagePoller {
  private timer: ReturnType<typeof setInterval> | null = null;
  private popover: BrowserWindow;
  private tray: Tray;
  private lastData: UsageData | null = null;

  constructor(popover: BrowserWindow, tray: Tray) {
    this.popover = popover;
    this.tray = tray;
  }

  start() {
    const settings = getSettings();
    this.tick();
    this.timer = setInterval(() => this.tick(), settings.refreshIntervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  restart() {
    this.stop();
    this.start();
  }

  async tick() {
    const [claudeResult, openaiResult] = await Promise.allSettled([
      scrapeClaude(),
      scrapeOpenAI(),
    ]);

    const claude: ProviderUsage =
      claudeResult.status === 'fulfilled'
        ? claudeResult.value
        : {
            provider: 'claude',
            isLoggedIn: false,
            lastFetched: new Date(),
            error: (claudeResult.reason as Error).message,
            models: [],
            resetsIn: null,
          };

    const openai: ProviderUsage =
      openaiResult.status === 'fulfilled'
        ? openaiResult.value
        : {
            provider: 'openai',
            isLoggedIn: false,
            lastFetched: new Date(),
            error: (openaiResult.reason as Error).message,
            models: [],
            resetsIn: null,
          };

    const data: UsageData = { claude, openai, timestamp: new Date() };
    this.lastData = data;

    if (!this.popover.isDestroyed()) {
      this.popover.webContents.send('usage-update', data);
    }

    const claudePct = claude.models[0]?.percentage ?? null;
    const openaiPct = openai.models[0]?.percentage ?? null;

    this.tray.setTitle(buildTrayTitle(claudePct, openaiPct));

    this.checkThresholds(data);
  }

  getLastData(): UsageData | null {
    return this.lastData;
  }

  private checkThresholds(data: UsageData) {
    const settings = getSettings();
    if (!settings.showNotifications) return;

    for (const provider of [data.claude, data.openai]) {
      for (const model of provider.models) {
        if (model.percentage >= settings.warningThreshold) {
          const name = provider.provider === 'claude' ? 'Claude' : 'OpenAI';
          new Notification({
            title: `${name} Usage Warning`,
            body: `${model.name} is at ${model.percentage}% usage`,
          }).show();
        }
      }
    }
  }
}
