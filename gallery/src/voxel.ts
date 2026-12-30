import * as THREE from 'three';

/** Everything cute in the game is built here from tiny cubes, so there are no model or image downloads. */
type Paint = (x: number, y: number, z: number) => string | null | false | undefined;
type Range = [number, number];

/** Fills a grid by asking `paint` for a colour at each cell centre, and keeps only the visible faces. */
export function voxelize(size: number, xr: Range, yr: Range, zr: Range, paint: Paint) {
  const nx = xr[1] - xr[0], ny = yr[1] - yr[0], nz = zr[1] - zr[0];
  const cells: (string | null)[] = new Array(nx * ny * nz).fill(null);
  const at = (i: number, j: number, k: number) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? null : cells[i + nx * (j + ny * k)]);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) cells[i + nx * (j + ny * k)] = paint(xr[0] + i + 0.5, yr[0] + j + 0.5, zr[0] + k + 0.5) || null;

  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const c = new THREE.Color();
  // direction, then the four corners of that face
  const faces: [number[], number[][]][] = [
    [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]],
    [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
    [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]],
  ];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const hex = at(i, j, k);
    if (!hex) continue;
    const shade = 0.95 + 0.1 * (Math.abs(Math.sin(i * 12.98 + j * 78.23 + k * 37.7) * 43758.5) % 1);
    c.set(hex).multiplyScalar(shade);
    for (const [d, corners] of faces) {
      if (at(i + d[0], j + d[1], k + d[2])) continue;
      const n = pos.length / 3;
      for (const v of corners) { pos.push((xr[0] + i + v[0]) * size, (yr[0] + j + v[1]) * size, (zr[0] + k + v[2]) * size); nor.push(...d); col.push(c.r, c.g, c.b); }
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

const blob = (x: number, y: number, z: number, a: number, b: number, c: number, p = 3) => Math.abs(x / a) ** p + Math.abs(y / b) ** p + Math.abs(z / c) ** p <= 1;
const within = (v: number, a: number, b: number) => v >= a && v < b;

/* ---------- Characters. They face -z. ---------- */
export type Who = 'akriti' | 'recruiter' | 'engineer' | 'scientist' | 'cat';
export const CAST: { id: Who; name: string; line: string }[] = [
  { id: 'recruiter', name: 'The Recruiter', line: 'Has a briefcase, a deadline and good questions.' },
  { id: 'engineer', name: 'The Engineer', line: 'Never climbs a tower without a helmet.' },
  { id: 'scientist', name: 'The Scientist', line: 'Here for the evidence.' },
  { id: 'cat', name: 'The Office Cat', line: 'Attends every meeting. Takes no notes.' },
  { id: 'akriti', name: 'Akriti', line: 'Your host. She knows every story in here.' },
];

type Look = { skin: string; hair: string; top: string; shirt: string; legs: string; shoes: string; sleeve: string };
const LOOKS: Record<Who, Look> = {
  akriti: { skin: '#cf8f63', hair: '#33201f', top: '#12909c', shirt: '#ec3f7b', legs: '#2b3a70', shoes: '#ffffff', sleeve: '#0e7a85' },
  recruiter: { skin: '#f0c19b', hair: '#8a3d22', top: '#27356b', shirt: '#ffffff', legs: '#27356b', shoes: '#4a2a1c', sleeve: '#2f3f7d' },
  engineer: { skin: '#a96b45', hair: '#241815', top: '#ff8a1f', shirt: '#3b6fd1', legs: '#34508c', shoes: '#5a3a24', sleeve: '#3b6fd1' },
  scientist: { skin: '#e3a97f', hair: '#1f1b2e', top: '#ffffff', shirt: '#3fb59b', legs: '#5b5f7a', shoes: '#2b2b38', sleeve: '#f1f4fb' },
  cat: { skin: '#f6a045', hair: '#f6a045', top: '#f6a045', shirt: '#fff4e3', legs: '#f6a045', shoes: '#fff4e3', sleeve: '#f6a045' },
};

const DARK = '#1d1220', WHITE = '#ffffff';

function headPaint(who: Who, k: Look): Paint {
  return (x, y, z) => {
    const ax = Math.abs(x);
    if (who === 'scientist' && within(z, -9, -8) && ax < 6 && ax >= 1 && Math.abs(y) < 3 && (ax < 2 || ax >= 5 || Math.abs(y) >= 2)) return '#3a3f63';
    if (who === 'scientist' && within(z, -9, -8) && ax < 1 && within(y, 0, 1)) return '#3a3f63';
    if (who === 'engineer') {
      if (within(y, 3, 4) && x * x + (z + 1) * (z + 1) < 118) return '#ffc22e';
      if (y >= 4 && blob(x, y - 1, z, 9.4, 9, 9.2, 2.6)) return ax < 1.5 ? '#ffd968' : '#ffc22e';
    }
    if (who === 'cat') {
      const e = ax - 5;
      if (y > 5 && Math.abs(e) < (13 - y) * 0.6 && Math.abs(z) < 1.6) return Math.abs(e) < (11 - y) * 0.4 && z < 0 ? '#ff9db0' : '#e88a2c';
    } else if (who === 'scientist' && blob(x, y - 10, z - 3, 4, 3.6, 4, 2.4)) return k.hair;
    if (who === 'akriti' && blob(x, y + 5.5, z - 4.8, 8.6, 9, 4.2, 3)) return k.hair;
    if (who === 'recruiter' && z > 0 && blob(x, y + 2.5, z - 2, 9.2, 7, 7, 3)) return k.hair;
    if (who !== 'cat' && blob(x, y - 0.7, z - 0.3, 9, 8.7, 8.7)) {
      const parted = who === 'akriti' || who === 'recruiter' ? y > 3 + Math.min(2.5, Math.abs(x + 2) * 0.35) * (z < -4 ? -0.6 : 0) + (z < -4 ? 1.2 : 0) : y > 4;
      if (parted || z > 0 || (ax > 7.2 && z > -4.5)) return who === 'engineer' && y > 3 ? '#ffc22e' : within(y, 6, 7) && x < -1 && z < 3 ? '#5a3c3a' : k.hair;
    }
    if (!blob(x, y, z, 8, 7.6, 7.6)) return null;
    if (z < -5) {
      if (within(ax, 2, 4) && within(y, -2, 1)) return y > 0 && within(ax, 3, 4) ? WHITE : DARK;
      if (within(ax, 5, 7) && within(y, -4, -2)) return '#f58a86';
      if (within(y, -4, -3) && ax < 1) return who === 'cat' ? '#ff7d93' : '#a33a43';
      if (within(y, -3, -2) && within(ax, 1, 2) && who !== 'cat') return '#a33a43';
      if (who === 'cat' && blob(x, y + 4, 0, 4, 2.6, 9)) return '#fff4e3';
    }
    if (who === 'cat' && y > 4 && within(ax % 4, 0, 1.2)) return '#d9771f';
    return k.skin;
  };
}

function bodyPaint(who: Who, k: Look): Paint {
  return (x, y, z) => {
    const ax = Math.abs(x);
    if (who === 'akriti') { // marigold flag carried on her back
      if (within(x, 5, 6) && within(z, 4, 5) && within(y, -5, 27)) return '#7a4a2c';
      if (within(z, 4, 5) && x >= 6 && x < 17 && Math.abs(y - 22) < 5 - (x - 6) * 0.42) return '#ffc53d';
    }
    if (!blob(x, y, z, 5.8 + (y < -2 ? 0.6 : 0), 6, 4 + (y < -2 ? 0.4 : 0), 4)) return null;
    if (who === 'akriti') { if (y < -5) return '#ffc53d'; if (y < -2) return k.shirt; if (ax < 1.5 && z < -1) return k.shirt; return k.top; }
    if (who === 'recruiter') { if (z < -1 && ax < 1 && y < 4) return '#e0326e'; if (z < -1 && ax < 2 + y * 0.35) return k.shirt; return y < -4 ? '#1f2b58' : k.top; }
    if (who === 'engineer') { if (within(y, -2, -1) || within(ax, 3, 4)) return '#fff27a'; if (ax < 1 && z < 0) return k.shirt; return k.top; }
    if (who === 'scientist') { if (z < -1 && ax < 1.5) return k.shirt; if (within(ax, 3, 5) && within(y, -3, -2) && z < 0) return '#cdd5e8'; return k.top; }
    if (z < -1 && ax < 1.2 && y < 4 && y > -3) return '#3b6fd1'; // the cat's tie
    return z < 0 && ax < 4 ? k.shirt : within(y % 3, 0, 1) ? '#d9771f' : k.top;
  };
}

const armPaint = (who: Who, k: Look, right: boolean): Paint => (x, y, z) => {
  if (right && who === 'recruiter' && within(y, -17, -10) && Math.abs(x) < 1.6 && Math.abs(z) < 5) return Math.abs(z) < 1 && y > -12 ? '#ffc53d' : '#7b4526';
  if (right && who === 'engineer' && within(y, -11, -8) && Math.abs(x) < 1 && within(z, -7, 1)) return '#b9c4d6';
  if (right && who === 'engineer' && within(y, -13, -7) && Math.abs(x) < 1 && within(z, -9, -7) && !within(y, -11, -9)) return '#b9c4d6';
  if (right && who === 'scientist') { const h = y + 15; if (h > 0 && h < 6 && Math.hypot(x, z + 2) < (h < 4 ? 3.4 - h * 0.6 : 1.1)) return h < 2.5 ? '#ff5fa2' : '#dff3ff'; }
  if (!blob(x, y + 4.5, z, 2.1, 5, 2.1, 3)) return null;
  return y < -7 ? (who === 'cat' ? k.shoes : k.skin) : k.sleeve;
};
const legPaint = (k: Look): Paint => (x, y, z) => (y < -5 ? (blob(x, 0, z + 0.8, 2.5, 1, 3.4, 4) ? k.shoes : null) : blob(x, 0, z, 2.3, 1, 2.3, 4) ? k.legs : null);

const V = 0.045;
export type Parts = { head: THREE.BufferGeometry; body: THREE.BufferGeometry; armL: THREE.BufferGeometry; armR: THREE.BufferGeometry; leg: THREE.BufferGeometry; tail?: THREE.BufferGeometry };
const made = new Map<Who, Parts>();
export function character(who: Who): Parts {
  let p = made.get(who);
  if (!p) {
    const k = LOOKS[who];
    p = {
      head: voxelize(V, [-12, 12], [-15, 15], [-12, 12], headPaint(who, k)),
      body: voxelize(V, [-8, 18], [-7, 28], [-6, 6], bodyPaint(who, k)),
      armL: voxelize(V, [-4, 4], [-10, 1], [-4, 4], armPaint(who, k, false)),
      armR: voxelize(V, [-4, 4], [-18, 1], [-10, 6], armPaint(who, k, true)),
      leg: voxelize(V, [-3, 3], [-7, 0], [-5, 4], legPaint(k)),
      tail: who === 'cat' ? voxelize(V, [-2, 2], [-3, 14], [0, 12], (x, y, z) => { const t = z / 11, cy = Math.sin(t * 2.6) * 9 - 1; return Math.abs(x) < 1.5 && Math.abs(y - cy) < 2 && z < 11 ? (t > 0.75 ? '#fff4e3' : Math.floor(z) % 4 === 0 ? '#d9771f' : '#f6a045') : null; }) : undefined,
    };
    made.set(who, p);
  }
  return p;
}
export const CELL = V;

/* ---------- Things to find beside each panel. They face +z. ---------- */
type Box = [x: number, y: number, z: number, w: number, h: number, d: number, colour: string];
const house = (x: number, wall: string, roof: string): Box[] => [[x, 0, -3, 6, 5, 6, wall], [x - 1, 5, -4, 8, 1, 8, roof], [x, 6, -3, 6, 1, 6, roof], [x + 1, 7, -2, 4, 1, 4, roof], [x + 2, 0, 3, 2, 3, 1, '#6b2c4a'], [x + 4, 2, 3, 1, 2, 1, '#bfe6ff']];
const cone = (x: number, z: number): Box[] => [[x - 3, 0, z - 3, 6, 1, 6, '#2b2b38'], [x - 2, 1, z - 2, 4, 3, 4, '#ff6a1f'], [x - 2, 4, z - 2, 4, 1, 4, '#ffffff'], [x - 1, 5, z - 1, 2, 4, 2, '#ff6a1f']];
const PROPS: Box[][] = [
  [[-5, 0, -4, 10, 2, 8, '#2f3350'], [-3, 2, -3, 3, 12, 3, '#e8ecf7'], [-4, 5, -2, 9, 1, 6, '#2f3350'], [1, 6, -1, 2, 5, 3, '#e8ecf7'], [0, 11, -2, 4, 6, 4, '#0f7f8c'], [1, 17, -1, 2, 2, 2, '#2f3350'], [2, 6, 1, 2, 1, 2, '#ff5fa2'], [-5, 10, -2, 2, 2, 2, '#ffc53d']], // microscope
  [[-9, 0, -4, 18, 4, 7, '#3f8a55'], [-7, 4, -4, 13, 4, 6, '#4d9b62'], [-5, 8, -3, 9, 4, 5, '#7c8fb0'], [-3, 12, -3, 5, 3, 4, '#a9b8d1'], [-2, 15, -2, 3, 2, 3, '#ffffff'], [-1, 4, 2, 8, 5, 3, '#fff1dc'], [-2, 9, 1, 10, 1, 5, '#e0326e'], [2, 4, 5, 2, 3, 1, '#6b2c4a'], [0, 6, 5, 1, 2, 1, '#5fb6d6'], [5, 6, 5, 1, 2, 1, '#5fb6d6']], // hill campus
  [[-7, 0, -2, 4, 4, 4, '#ffc53d'], [-7, 4, -2, 4, 1, 4, '#d99a12'], [-2, 0, -2, 4, 7, 4, '#ffc53d'], [-2, 7, -2, 4, 1, 4, '#d99a12'], [-2, 3, -2, 4, 1, 4, '#d99a12'], [3, 0, -2, 4, 12, 4, '#ffc53d'], [3, 12, -2, 4, 1, 4, '#d99a12'], [3, 8, -2, 4, 1, 4, '#d99a12'], [3, 4, -2, 4, 1, 4, '#d99a12']], // growing coins
  [[-8, 0, -4, 16, 6, 8, '#d8344a'], [-8, 6, -4, 16, 2, 8, '#b32439'], [-1, 5, 4, 2, 3, 1, '#ffc53d'], [-4, 8, -1, 1, 3, 2, '#2b2b38'], [3, 8, -1, 1, 3, 2, '#2b2b38'], [-4, 11, -1, 8, 1, 2, '#2b2b38'], [6, 8, -2, 2, 7, 1, '#b9c4d6'], [5, 14, -2, 4, 2, 1, '#b9c4d6']], // toolbox
  [...house(-9, '#ffe0b0', '#e0326e'), ...house(0, '#cfeeff', '#0f7f8c'), [7, 0, 2, 2, 3, 2, '#6b4a2c'], [6, 3, 1, 4, 4, 4, '#58a869']], // district
  [[-1, 0, -2, 2, 6, 2, '#6a6f86'], ...Array.from({ length: 9 }, (_, i): Box => [-9, 4 + i, 3 - i, 18, 1, 1, i % 3 === 1 ? '#a9c6ff' : '#2757c7']), [-4, 4, -6, 1, 9, 11, '#1b2d63'], [3, 4, -6, 1, 9, 11, '#1b2d63']], // solar panel
  [...cone(-5, 0), ...cone(4, -1), ...cone(0, 4)], // cones
  [...Array.from({ length: 16 }, (_, i): Box => { const w = Math.max(1, 5 - Math.floor(i / 4)); return i % 3 === 0 ? [-w, i, -w, w * 2, 1, w * 2, '#ef4560'] : [-w, i, -w, 1, 1, 1, '#ef4560']; }), ...Array.from({ length: 16 }, (_, i): Box => { const w = Math.max(1, 5 - Math.floor(i / 4)); return [w - 1, i, w - 1, 1, 1, 1, '#ef4560']; }), ...Array.from({ length: 16 }, (_, i): Box => { const w = Math.max(1, 5 - Math.floor(i / 4)); return [-w, i, w - 1, 1, 1, 1, '#ef4560']; }), [-1, 16, -1, 2, 4, 2, '#ffffff'], [-1, 20, -1, 2, 1, 2, '#ffc53d'], [-4, 12, 1, 3, 3, 1, '#ffffff'], [2, 9, 2, 3, 3, 1, '#ffffff']], // tower
  [[-9, 0, -2, 2, 9, 4, '#5a5f78'], [7, 0, -2, 2, 9, 4, '#5a5f78'], [-10, 5, 0, 20, 4, 2, '#ffffff'], ...[-9, -3, 3].map((x): Box => [x, 5, 0, 3, 4, 2, '#ff6a1f']), [-3, 9, -3, 7, 3, 6, '#ffc22e'], [-4, 9, -4, 9, 1, 8, '#ffc22e'], [-2, 12, -2, 5, 1, 4, '#ffd968']], // barrier and helmet
  [[-4, 0, -3, 8, 3, 6, '#3a2430'], [-2, 3, -1, 4, 2, 3, '#d99a12'], [-1, 5, 0, 2, 2, 1, '#ffc53d'], [-4, 7, -2, 8, 7, 5, '#ffc53d'], [-7, 9, 0, 3, 1, 1, '#ffc53d'], [-7, 10, 0, 1, 3, 1, '#ffc53d'], [4, 9, 0, 3, 1, 1, '#ffc53d'], [6, 10, 0, 1, 3, 1, '#ffc53d'], [-7, 12, 0, 3, 1, 1, '#ffc53d'], [4, 12, 0, 3, 1, 1, '#ffc53d'], [-1, 9, 3, 2, 3, 1, '#ffffff']], // trophy
  [[-3, 0, -2, 6, 1, 4, '#2b2b38'], [-1, 1, -1, 2, 3, 2, '#2b2b38'], [-9, 4, -1, 18, 12, 2, '#2b2b38'], [-8, 5, 1, 16, 10, 1, '#f3f6ff'], [-7, 6, 2, 2, 3, 1, '#ff5500'], [-4, 6, 2, 2, 5, 1, '#0f7f8c'], [-1, 6, 2, 2, 4, 1, '#e0326e'], [2, 6, 2, 2, 7, 1, '#ffc53d'], [5, 6, 2, 2, 6, 1, '#ff5500']], // dashboard
  [...Array.from({ length: 10 }, (_, i): Box => [-6 + (i % 3) - 1, i, -4 + (i % 2), 12, 1, 8, i % 2 ? '#ffffff' : '#dcd3ee']), [-3, 10, 0, 1, 6, 1, '#e0326e'], [-3, 10, 1, 1, 1, 2, '#ffc53d']], // ten sheets
  [[-8, 0, -1, 16, 1, 9, '#c4cbe0'], [-7, 1, 0, 14, 1, 5, '#5a5f78'], [-8, 1, -2, 16, 11, 1, '#c4cbe0'], [-7, 2, -1, 14, 9, 1, '#1d7a46'], ...[3, 5, 7, 9].flatMap((y): Box[] => [[-6, y, 0, 3, 1, 1, '#d8f5e2'], [-2, y, 0, 3, 1, 1, '#d8f5e2'], [2, y, 0, 3, 1, 1, '#d8f5e2']])], // spreadsheet laptop
  [[-1, 0, -1, 2, 19, 2, '#7a4a2c'], [-8, 14, 1, 14, 4, 1, '#e0326e'], [6, 15, 1, 2, 2, 1, '#e0326e'], [-6, 9, 1, 14, 4, 1, '#0f7f8c'], [-8, 10, 1, 2, 2, 1, '#0f7f8c'], [-7, 4, 1, 12, 4, 1, '#ffc53d'], [5, 5, 1, 2, 2, 1, '#ffc53d']], // signpost
  [[-1, 0, -1, 2, 9, 2, '#7a4a2c'], [-4, 9, -5, 8, 6, 10, '#3b6fd1'], [-3, 15, -5, 6, 1, 10, '#3b6fd1'], [-3, 10, 5, 6, 4, 1, '#27509f'], [4, 12, 1, 1, 5, 1, '#e0326e'], [4, 15, 2, 1, 2, 3, '#e0326e'], [-2, 11, 6, 4, 2, 2, '#ffffff']], // letterbox
];
export const PROP_COUNT = PROPS.length;
export const prop = (i: number) => {
  const boxes = PROPS[i];
  return voxelize(0.085, [-11, 11], [0, 22], [-8, 9], (x, y, z) => {
    let hit: string | null = null;
    for (const [bx, by, bz, w, h, d, colour] of boxes) if (x > bx && x < bx + w && y > by && y < by + h && z > bz && z < bz + d) hit = colour;
    return hit;
  });
};

export const star = () => voxelize(0.055, [-9, 9], [-9, 9], [-2, 2], (x, y, z) => {
  const a = Math.atan2(x, y), seg = Math.PI / 5;
  const t = Math.abs((((a % (2 * seg)) + 2 * seg) % (2 * seg)) - seg) / seg; // 1 at a tip, 0 in a notch
  const r = Math.hypot(x, y);
  return r < 4 + 4.8 * t ** 1.3 - Math.abs(z) * 0.4 ? (r < 3.4 ? '#ffe58a' : '#ffc53d') : null;
});
