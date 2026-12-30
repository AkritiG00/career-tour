import { createContext, useContext } from 'react';
import { COUNT } from './data';

/** Gallery measurements, in metres-ish units. The visitor stands near the centre and looks out at the wall. */
export const R = 13; // wall radius
export const PANEL_R = 12.55;
export const PANEL_ARC = (38 * Math.PI) / 180;
export const PANEL_H = 3.9;
export const TIERS = [11.8, 7.55, 3.3]; // top, middle, bottom
export const STEP = (Math.PI * 2) / COUNT; // angle between neighbouring stops
export const MOUND_H = 3.2;

export const tierY = (i: number) => TIERS[((i % 3) + 3) % 3];

export const STAR_R = 9; // how far out the stars sit
const NEAREST = 3.8, FURTHEST = 10.1; // how close the player can get to the rock and the wall

/** The player walks in a circle, so position is an angle (in stops) and a distance from the middle. */
export type Player = {
  a: number; r: number; y: number; // place
  va: number; vr: number; vy: number; // speed
  turn: number; // facing, relative to "looking at the wall"
  goal: number | null; // walk here by itself
  keys: { x: number; y: number }; stick: { x: number; y: number }; // input
};

export type Spring = { x: number; v: number; to: number };

/** Mutable state shared by the controls and the scene. Read every frame, never causes a React render. */
export type Rig = {
  turn: Spring; // position along the wall, in stops (1 = one panel). Unbounded, so it can go round and round.
  focus: Spring; // 0 = gallery view, 1 = zoomed in on a panel
  height: Spring; // where the camera looks, vertically
  stage: Spring; // 0 = choosing a character, 1 = playing
  shift: number; // pixels to slide the picture left, to make room for the chat
  player: Player;
  hover: number | null;
  dir: number;
  lastInput: number;
};

export const makeRig = (): Rig => ({
  turn: { x: 0, v: 0, to: 0 },
  focus: { x: 0, v: 0, to: 0 },
  height: { x: tierY(0), v: 0, to: tierY(0) },
  stage: { x: 0, v: 0, to: 0 },
  shift: 0,
  player: { a: 0, r: 7.4, y: 0, va: 0, vr: 0, vy: 0, turn: 0, goal: null, keys: { x: 0, y: 0 }, stick: { x: 0, y: 0 } },
  hover: null,
  dir: 1,
  lastInput: 0,
});

/** Damped spring. Fixed sub-steps keep it stable when a frame is slow. */
export function step(s: Spring, dt: number, stiffness: number, damping: number) {
  const n = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += ((s.to - s.x) * stiffness - s.v * damping) * h;
    s.x += s.v * h;
  }
}

const SPEED = 5.4;
export function movePlayer(rig: Rig, dt: number) {
  const p = rig.player;
  const free = rig.focus.to === 0 && rig.stage.to === 1;
  let x = free ? p.keys.x + p.stick.x : 0, y = free ? p.keys.y + p.stick.y : 0;
  let pace = 1;
  const push = Math.hypot(x, y);
  if (push > 1) { x /= push; y /= push; }
  if (push > 0.05) p.goal = null;
  else if (p.goal !== null) {
    const da = (p.goal - p.a) * STEP * p.r, dr = STAR_R - 0.5 - p.r;
    pace = 1 + Math.min(2.2, Math.abs(p.goal - p.a) * 0.4);
    x = Math.max(-1, Math.min(1, da / 0.7));
    y = Math.max(-1, Math.min(1, dr / 0.7));
    if (Math.abs(da) < 0.06 && Math.abs(dr) < 0.06 && !rig.lastInput) p.goal = null;
  }
  const k = 1 - Math.exp(-11 * dt);
  p.va += (x * SPEED * pace - p.va) * k;
  p.vr += (y * SPEED - p.vr) * k;
  p.r = Math.max(NEAREST, Math.min(FURTHEST, p.r + p.vr * dt));
  p.a += (p.va * dt) / (p.r * STEP);
  p.vy -= 22 * dt;
  p.y = Math.max(0, p.y + p.vy * dt);
  if (p.y === 0) p.vy = 0;
  // Face the way you walk. After walking somewhere by itself, turn to the wall.
  const walking = Math.hypot(p.va, p.vr) > 0.5;
  const want = walking ? Math.atan2(p.va, p.vr) : p.goal === null && push <= 0.05 ? 0 : p.turn;
  const d = Math.atan2(Math.sin(want - p.turn), Math.cos(want - p.turn));
  p.turn += d * (1 - Math.exp(-(walking ? 12 : 3) * dt));
}

export const RigContext = createContext<Rig>(makeRig());
export const useRig = () => useContext(RigContext);
export const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
