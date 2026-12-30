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

export type Spring = { x: number; v: number; to: number };

/** Mutable state shared by the controls and the scene. Read every frame, never causes a React render. */
export type Rig = {
  turn: Spring; // position along the wall, in stops (1 = one panel). Unbounded, so it can go round and round.
  focus: Spring; // 0 = gallery view, 1 = zoomed in on a panel
  height: Spring; // where the camera looks, vertically
  moved: boolean; // has the visitor started walking?
  hover: number | null;
  dir: number;
  lastInput: number;
};

export const makeRig = (): Rig => ({
  turn: { x: -2.2, v: 0, to: 0 },
  focus: { x: 0, v: 0, to: 0 },
  height: { x: tierY(0), v: 0, to: tierY(0) },
  moved: false,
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

export const RigContext = createContext<Rig>(makeRig());
export const useRig = () => useContext(RigContext);
export const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
