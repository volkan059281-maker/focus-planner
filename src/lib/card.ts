import type { Theme } from '../types';
import { HEAT_COLORS } from './stats';

export const CARD_W = 1200;
export const CARD_H = 630;

export interface CardData {
  theme: Theme;
  appName: string;
  goalTitle: string;
  heatTitle: string;
  stats: { label: string; value: string }[];
  /** [hafta][gün]; null = gelecek */
  levels: (number | null)[][];
  footer: string;
  site?: string;
}

const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const SERIF = 'ui-serif, Georgia, Cambria, "Times New Roman", serif';

const PALETTE = {
  light: { bg: '#fbf8f1', card: '#f6f1e5', border: '#dccfb2', text: '#272a2e', muted: '#5a5f66', accent: '#5b7f6b' },
  dark: { bg: '#17181a', card: '#1e2023', border: '#32363b', text: '#f6f1e5', muted: '#b9b5a6', accent: '#8fb5a0' },
};

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function fit(c: CanvasRenderingContext2D, s: string, maxW: number) {
  if (c.measureText(s).width <= maxW) return s;
  let t = s;
  while (t.length > 1 && c.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

function wrap(c: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (c.measureText(test).width <= maxW || !cur) {
      cur = test;
      continue;
    }
    lines.push(cur);
    cur = words[i];
    if (lines.length === maxLines - 1) {
      cur = words.slice(i).join(' ');
      break;
    }
  }
  if (cur) lines.push(cur);
  return lines.map((l) => fit(c, l, maxW));
}

function fontFit(c: CanvasRenderingContext2D, text: string, weight: number, max: number, maxW: number) {
  let px = max;
  do {
    c.font = `${weight} ${px}px ${SERIF}`;
    px -= 2;
  } while (c.measureText(text).width > maxW && px > 22);
}

export function renderCard(d: CardData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const c = canvas.getContext('2d')!;
  const p = PALETTE[d.theme];
  const heat = HEAT_COLORS[d.theme];

  c.fillStyle = p.bg;
  c.fillRect(0, 0, CARD_W, CARD_H);
  rr(c, 24, 24, CARD_W - 48, CARD_H - 48, 28);
  c.fillStyle = p.card;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = p.border;
  c.stroke();

  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';

  // Uygulama adı
  c.fillStyle = p.accent;
  c.font = `700 26px ${SANS}`;
  c.fillText(d.appName, 72, 100);

  // Hedef başlığı (en çok 2 satır)
  c.fillStyle = p.text;
  c.font = `600 60px ${SERIF}`;
  wrap(c, d.goalTitle, 660, 2).forEach((line, i) => c.fillText(line, 72, 190 + i * 70));

  // İstatistikler
  const widths = [220, 220, 220];
  let x = 72;
  d.stats.slice(0, 3).forEach((s, i) => {
    c.fillStyle = p.text;
    fontFit(c, s.value, 600, 50, widths[i] - 16);
    c.fillText(s.value, x, 430);
    c.fillStyle = p.muted;
    c.font = `400 22px ${SANS}`;
    c.fillText(fit(c, s.label, widths[i] - 16), x, 466);
    x += widths[i];
  });

  // Mini ısı haritası
  const cell = 36;
  const gap = 8;
  const gx = CARD_W - 72 - (8 * (cell + gap) - gap);
  const gy = 210;
  c.fillStyle = p.muted;
  c.font = `500 22px ${SANS}`;
  c.fillText(d.heatTitle, gx, gy - 24);
  d.levels.forEach((week, w) =>
    week.forEach((lv, day) => {
      if (lv === null) return;
      rr(c, gx + w * (cell + gap), gy + day * (cell + gap), cell, cell, 8);
      c.fillStyle = heat[lv];
      c.fill();
    }),
  );

  // Alt bilgi
  c.fillStyle = p.muted;
  c.font = `400 22px ${SANS}`;
  c.fillText(d.footer, 72, 562);
  if (d.site) {
    c.textAlign = 'right';
    c.fillText(d.site, CARD_W - 72, 562);
    c.textAlign = 'left';
  }

  return canvas;
}

export function downloadCard(d: CardData, filename: string) {
  const canvas = renderCard(d);
  const save = (url: string, revoke?: boolean) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revoke) setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  if (canvas.toBlob) {
    canvas.toBlob((b) => (b ? save(URL.createObjectURL(b), true) : save(canvas.toDataURL('image/png'))), 'image/png');
  } else {
    save(canvas.toDataURL('image/png'));
  }
}
