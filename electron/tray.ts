import { nativeImage, NativeImage } from 'electron';
import path from 'path';

// Returns a text-based tray title (simpler, no canvas dependency)
export function buildTrayTitle(claudePct: number | null, openaiPct: number | null): string {
  const bar = (pct: number | null, width = 5): string => {
    if (pct === null) return '·····';
    const filled = Math.round((pct / 100) * width);
    return '█'.repeat(filled) + '░'.repeat(width - filled);
  };

  const c = bar(claudePct);
  const x = bar(openaiPct);
  return ` C:${c}  X:${x}`;
}

export function getTrayIcon(): NativeImage {
  try {
    const iconPath = path.join(__dirname, '..', 'assets', 'iconTemplate.png');
    return nativeImage.createFromPath(iconPath);
  } catch {
    return nativeImage.createEmpty();
  }
}
