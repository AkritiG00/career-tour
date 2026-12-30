import * as THREE from 'three';
import { CHAPTERS, PANELS, type Art, type Panel } from './data';

/** Panel artwork is drawn once on a 2D canvas, then used as a texture. No image downloads. */
const FONT = '"Host Grotesk Variable", system-ui, sans-serif';
const W = 1536, H = 730; // same shape as the panels
const TAU = Math.PI * 2;

type Skin = { bg: string; fg: string; a: string; b: string; soft: string };
const SKINS: Skin[] = [
  { bg: '#fff8f2', fg: '#260b00', a: '#ff5500', b: '#0f7f8c', soft: '#ffe0cc' }, // Background
  { bg: '#1b1230', fg: '#ffffff', a: '#ffc53d', b: '#ff7a3d', soft: '#3a2b5c' }, // Core projects
  { bg: '#bfe6ff', fg: '#0b2338', a: '#0f5f9c', b: '#ff5500', soft: '#8fcdf2' }, // Leadership
  { bg: '#ffffff', fg: '#1b1230', a: '#ff5500', b: '#1b1230', soft: '#e9e4f2' }, // Metrics
  { bg: '#ffc53d', fg: '#260b00', a: '#e0326e', b: '#0f7f8c', soft: '#ffdc85' }, // Contact
];

type C = CanvasRenderingContext2D;
const box = (c: C, f: string, x: number, y: number, w: number, h: number, r = 0) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const dot = (c: C, f: string, x: number, y: number, r: number) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c: C, f: string, ...p: number[]) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const line = (c: C, s: string, w: number, ...p: number[]) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const text = (c: C, f: string, s: string, x: number, y: number, size: number, weight = 700, align: CanvasTextAlign = 'left') => { c.fillStyle = f; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.fillText(s, x, y); };

/** Each drawing fills a 640 x 730 area on the right of the panel. */
const ART: Record<Art, (c: C, k: Skin) => void> = {
  cells(c, k) {
    dot(c, k.soft, 340, 365, 300);
    for (let i = 0; i <= 14; i++) {
      const y = 90 + i * 40, s = Math.sin(i * 0.62) * 130, d = Math.cos(i * 0.62);
      line(c, k.fg, 7, 340 - s, y, 340 + s, y);
      dot(c, k.a, 340 - s, y, 21 + d * 6);
      dot(c, k.b, 340 + s, y, 21 - d * 6);
    }
  },
  peaks(c, k) {
    dot(c, k.a, 470, 190, 80);
    poly(c, k.soft, -40, 730, 210, 250, 460, 730);
    poly(c, k.b, 120, 730, 390, 300, 700, 730);
    poly(c, '#fff', 390, 300, 332, 392, 372, 376, 398, 410, 428, 380, 456, 392);
    box(c, k.fg, 290, 560, 200, 170, 6);
    poly(c, k.a, 270, 560, 390, 480, 510, 560);
    for (let i = 0; i < 4; i++) box(c, k.bg, 312 + i * 42, 600, 24, 60, 12);
  },
  dial(c, k) {
    [k.b, k.soft, k.a].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 84; c.lineCap = 'butt'; c.beginPath(); c.arc(320, 460, 230, Math.PI * (1 + i / 3) + 0.03, Math.PI * (1 + (i + 1) / 3) - 0.03); c.stroke(); });
    line(c, k.fg, 18, 320, 460, 440, 300);
    dot(c, k.fg, 320, 460, 34);
    text(c, k.fg, 'Low', 90, 540, 40, 600, 'center');
    text(c, k.fg, 'High', 550, 540, 40, 600, 'center');
  },
  sites(c, k) { // 53 sites lit
    for (let i = 0; i < 100; i++) dot(c, (i * 37) % 100 < 53 ? k.a : k.soft, 62 + (i % 10) * 56, 114 + Math.floor(i / 10) * 56, 20);
  },
  district(c, k) { // 89 deployments + 103 rectifications = 192 squares
    for (let i = 0; i < 192; i++) box(c, i < 89 ? k.a : k.b, 40 + (i % 16) * 35, 118 + Math.floor(i / 16) * 35, 28, 28, 6);
    text(c, k.a, '89 deployed', 40, 595, 38, 600);
    text(c, k.b, '103 rectified', 320, 595, 38, 600);
  },
  solar(c, k) {
    dot(c, k.a, 480, 170, 86);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 2; i++) {
      const x = 40 + i * 270 - r * 46, y = 320 + r * 180;
      poly(c, '#2f62d4', x + 46, y, x + 296, y, x + 250, y + 150, x, y + 150);
      for (let q = 1; q < 4; q++) line(c, '#a9c6ff', 4, x + 46 + q * 62.5, y, x + q * 62.5, y + 150);
      line(c, '#a9c6ff', 4, x + 23, y + 75, x + 273, y + 75);
    }
  },
  crew(c, k) {
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - (r % 2); i++) {
      const x = 70 + i * 98 + (r % 2) * 49, y = 130 + r * 145, col = (r * 6 + i) % 5 === 0 ? k.b : k.a;
      c.fillStyle = col; c.beginPath(); c.roundRect(x - 36, y + 34, 72, 96, [36, 36, 8, 8]); c.fill();
      dot(c, k.fg, x, y + 6, 24);
      c.fillStyle = k.b; c.beginPath(); c.arc(x, y, 27, Math.PI, 0); c.fill(); box(c, k.b, x - 34, y - 3, 68, 8, 4);
    }
  },
  network(c, k) {
    const n: [number, number, string][] = [[320, 120, 'Operations'], [540, 290, 'Supply chain'], [460, 560, 'Vendor'], [180, 560, 'Vendor'], [100, 290, 'Energy']];
    n.forEach(([x, y]) => line(c, k.a, 9, 320, 350, x, y));
    n.forEach(([x, y, s], i) => { dot(c, i > 1 && i < 4 ? k.fg : k.a, x, y, 60); text(c, k.fg, s, x, y + 100, 34, 600, 'center'); });
    dot(c, k.b, 320, 350, 92);
    text(c, '#fff', 'Plan', 320, 366, 52, 700, 'center');
  },
  helmet(c, k) {
    dot(c, k.soft, 320, 365, 290);
    c.fillStyle = k.b; c.beginPath(); c.arc(320, 420, 210, Math.PI, 0); c.fill();
    box(c, '#ff8a4d', 280, 190, 80, 230, 30);
    box(c, k.fg, 70, 410, 500, 56, 28);
    line(c, k.fg, 26, 250, 555, 305, 610, 410, 505);
  },
  climb(c, k) { // only the two known rankings
    box(c, k.soft, 60, 480, 190, 180, 16);
    box(c, k.a, 390, 200, 190, 460, 16);
    text(c, k.fg, '12th', 155, 600, 78, 700, 'center');
    text(c, '#260b00', '4th', 485, 330, 104, 800, 'center');
    line(c, k.b, 14, 130, 410, 330, 180);
    line(c, k.b, 14, 262, 176, 332, 178, 316, 246);
  },
  bars(c, k) {
    box(c, k.b, 20, 120, 590, 430, 24); box(c, k.b, 270, 550, 90, 70); box(c, k.b, 190, 610, 250, 26, 13);
    box(c, '#fff', 46, 146, 538, 378, 10);
    [150, 230, 190, 290, 250].forEach((h, i) => box(c, i === 3 ? k.a : k.soft, 76 + i * 64, 500 - h, 46, h, 6));
    c.lineWidth = 34; c.lineCap = 'butt'; c.strokeStyle = k.soft; c.beginPath(); c.arc(492, 270, 56, 0, TAU); c.stroke(); c.strokeStyle = k.a; c.beginPath(); c.arc(492, 270, 56, -1.57, 2.4); c.stroke();
    for (let i = 0; i < 3; i++) box(c, k.soft, 424, 390 + i * 38, 136 - i * 26, 18, 9);
  },
  week(c, k) { // ten sheets, nine fixes, six of them free
    for (let i = 9; i >= 0; i--) { box(c, i % 2 ? k.soft : '#cfc6e2', 30 + i * 20, 230 - i * 16, 400, 430, 18); }
    box(c, k.b, 30, 230, 400, 430, 18);
    for (let i = 0; i < 9; i++) box(c, i < 6 ? k.a : '#5a4d78', 64 + (i % 3) * 114, 266 + Math.floor(i / 3) * 122, 102, 106, 12);
  },
  grid(c, k) {
    box(c, '#fff', 30, 110, 580, 510, 20);
    c.save(); c.beginPath(); c.roundRect(30, 110, 580, 510, 20); c.clip();
    box(c, k.b, 30, 110, 580, 85);
    for (let r = 1; r < 6; r++) { line(c, '#ead9b0', 4, 30, 110 + r * 85, 610, 110 + r * 85); }
    for (let i = 1; i < 4; i++) line(c, '#ead9b0', 4, 30 + i * 145, 195, 30 + i * 145, 620);
    [[0, 1, 90], [1, 1, 60], [2, 2, 100], [0, 3, 70], [1, 3, 100], [3, 1, 80], [2, 4, 60], [3, 4, 100], [0, 5, 90], [3, 3, 50]].forEach(([x, y, w]) => box(c, k.soft, 50 + x * 145, 140 + y * 85, w, 24, 12));
    c.restore();
    c.strokeStyle = k.a; c.lineWidth = 10; c.strokeRect(320, 365, 145, 85);
    text(c, '#fff', '=XLOOKUP(', 56, 168, 46, 600);
  },
  signs(c, k) {
    box(c, k.fg, 306, 90, 28, 600, 8);
    ([['Business operations', 110, 1, k.a], ['Transformation', 240, -1, k.b], ['Operational excellence', 370, 1, k.fg], ['Product operations', 500, -1, k.a]] as const).forEach(([s, y, d, f]) => {
      const x = d > 0 ? 80 : 50;
      poly(c, f, x, y, x + 490, y, x + (d > 0 ? 540 : 490), y + 48, x + 490, y + 96, x, y + 96, x - (d < 0 ? 50 : 0), y + 48);
      text(c, '#fff', s, x + 245, y + 62, 40, 700, 'center');
    });
  },
  hello(c, k) {
    c.fillStyle = k.a; c.beginPath(); c.roundRect(30, 110, 460, 300, 60); c.fill(); poly(c, k.a, 110, 390, 230, 390, 100, 490);
    c.fillStyle = k.b; c.beginPath(); c.roundRect(220, 330, 390, 250, 60); c.fill(); poly(c, k.b, 440, 560, 550, 560, 560, 660);
    text(c, '#fff', 'Hello', 260, 292, 110, 800, 'center');
    for (let i = 0; i < 3; i++) dot(c, '#fff', 335 + i * 80, 455, 24);
  },
};

function finish(canvas: HTMLCanvasElement, anisotropy: number) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, C] {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return [el, el.getContext('2d')!];
}

export function panelTexture(p: Panel, anisotropy: number, scale: number) {
  const [el, c] = makeCanvas(W * scale, H * scale);
  c.scale(scale, scale);
  c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 34); c.clip();
  const k = SKINS[p.chapter];
  c.fillStyle = k.bg; c.fillRect(0, 0, W, H);
  c.save(); c.translate(850, 0); ART[p.art](c, k); c.restore();
  const lines = p.title.split('\n');
  c.letterSpacing = '-3px';
  lines.forEach((s, i) => text(c, k.fg, s, 72, 160 + i * 112, 112, 700));
  c.letterSpacing = '0px';
  text(c, k.fg, p.caption, 74, H - 70, 44, 500);
  return finish(el, anisotropy);
}

/** Chapter names painted on the wall between the panels. */
export function signTexture(chapter: number, anisotropy: number) {
  const [el, c] = makeCanvas(1024, 660);
  c.letterSpacing = '-6px';
  const words = CHAPTERS[chapter].split(' ');
  c.font = `800 200px ${FONT}`;
  const size = Math.min(230, (200 * 980) / Math.max(...words.map((w) => c.measureText(w).width)));
  words.forEach((w, i) => text(c, '#ffffff', w, 14, 330 + size * 0.36 + (i - (words.length - 1) / 2) * size * 0.92, size, 800));
  return finish(el, anisotropy);
}

/** One soft shadow, shared by every panel. */
export function shadowTexture() {
  const [el, c] = makeCanvas(256, 128);
  // Built from stacked rounded boxes: works in browsers without canvas blur
  for (let i = 0; i < 24; i++) { c.fillStyle = 'rgba(110,28,0,0.045)'; c.beginPath(); c.roundRect(4 + i * 1.2, 4 + i * 1.2, 248 - i * 2.4, 120 - i * 2.4, 26 - i * 0.6); c.fill(); }
  return finish(el, 1);
}

export const TEXTURE_STEPS = PANELS.length + CHAPTERS.length;
