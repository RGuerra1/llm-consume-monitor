import { BrowserWindow } from 'electron';

const LOGIN_URLS: Record<string, string> = {
  claude: 'https://claude.ai/login',
  openai: 'https://platform.openai.com/login',
};

const SUCCESS_PATTERNS: Record<string, RegExp> = {
  claude: /claude\.ai\/(?!login|sign)/i,
  openai: /platform\.openai\.com\/(?!auth|login|sign)/i,
};

export function showLoginWindow(provider: 'claude' | 'openai'): Promise<void> {
  return new Promise((resolve, reject) => {
    const win = new BrowserWindow({
      width: 520,
      height: 720,
      title: `Login to ${provider === 'claude' ? 'Claude' : 'OpenAI'}`,
      webPreferences: {
        partition: `persist:${provider}`,
        javascript: true,
      },
    });

    win.loadURL(LOGIN_URLS[provider]);

    const checkUrl = (_: unknown, url: string) => {
      if (SUCCESS_PATTERNS[provider].test(url)) {
        win.webContents.removeListener('did-navigate', checkUrl);
        setTimeout(() => {
          win.close();
          resolve();
        }, 1500);
      }
    };

    win.webContents.on('did-navigate', checkUrl);
    win.webContents.on('did-navigate-in-page', checkUrl);

    win.on('closed', () => {
      reject(new Error(`Login window closed for ${provider}`));
    });
  });
}
