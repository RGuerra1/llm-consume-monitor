import { app, BrowserWindow, Tray, ipcMain, screen } from 'electron';
import path from 'path';
import { getTrayIcon } from './tray';
import { UsagePoller } from './poller';
import { showLoginWindow } from './auth/loginWindow';
import { getSettings, setSettings } from './store';
import type { AppSettings } from './scrapers/types';

const isDev = process.env.NODE_ENV === 'development';
const RENDERER_URL = 'http://localhost:5173';

let tray: Tray | null = null;
let popover: BrowserWindow | null = null;
let poller: UsagePoller | null = null;

function createPopover(): BrowserWindow {
  const win = new BrowserWindow({
    width: 400,
    height: 440,
    show: false,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    transparent: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    win.loadURL(RENDERER_URL);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Hide when clicking outside
  win.on('blur', () => {
    if (win.isVisible()) win.hide();
  });

  return win;
}

function togglePopover() {
  if (!popover || !tray) return;

  if (popover.isVisible()) {
    popover.hide();
    return;
  }

  const trayBounds = tray.getBounds();
  const display = screen.getDisplayNearestPoint({ x: trayBounds.x, y: trayBounds.y });
  const popoverBounds = popover.getBounds();

  const x = Math.round(trayBounds.x + trayBounds.width / 2 - popoverBounds.width / 2);
  const y = trayBounds.y > display.workArea.height / 2
    ? trayBounds.y - popoverBounds.height - 4
    : trayBounds.y + trayBounds.height + 4;

  popover.setPosition(x, y);
  popover.show();
  popover.focus();
}

app.whenReady().then(() => {
  // macOS: hide dock icon
  if (process.platform === 'darwin') app.dock.hide();

  tray = new Tray(getTrayIcon());
  tray.setToolTip('Usage Monitor');
  tray.setTitle(' Loading…');

  popover = createPopover();

  tray.on('click', togglePopover);
  tray.on('right-click', togglePopover);

  poller = new UsagePoller(popover, tray);
  poller.start();

  // IPC handlers
  ipcMain.on('refresh', () => poller?.tick());

  ipcMain.on('login', async (_e, provider: 'claude' | 'openai') => {
    try {
      if (popover?.isVisible()) popover.hide();
      await showLoginWindow(provider);
      await poller?.tick();
    } catch {
      // User closed login window — that's fine
    }
  });

  ipcMain.handle('get-settings', () => getSettings());

  ipcMain.handle('set-settings', (_e, settings: Partial<AppSettings>) => {
    const saved = setSettings(settings);
    if (settings.refreshIntervalMs !== undefined) poller?.restart();
    if (settings.launchAtLogin !== undefined) {
      app.setLoginItemSettings({ openAtLogin: settings.launchAtLogin });
    }
    return saved;
  });
});

app.on('window-all-closed', () => {
  // Keep running even if all windows are closed (menu bar app)
});

app.on('before-quit', () => {
  poller?.stop();
});
