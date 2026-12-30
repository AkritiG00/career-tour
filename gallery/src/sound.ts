/** Small game sounds made in code. Silent until the visitor presses Start, and again if they mute. */
let ctx: AudioContext | null = null;
let on = true;
export const setSound = (v: boolean) => { on = v; };
export function wake() {
  try { ctx ??= new AudioContext(); void ctx.resume(); } catch { ctx = null; }
}
function tone(freq: number, at: number, length: number, type: OscillatorType = 'square', volume = 0.035) {
  if (!ctx || !on) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
}
export const play = {
  pick: () => tone(520, 0, 0.07),
  start: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.14)),
  jump: () => { tone(330, 0, 0.08); tone(495, 0.05, 0.1); },
  star: () => { tone(988, 0, 0.09); tone(1319, 0.08, 0.28); },
  open: () => tone(660, 0, 0.12, 'triangle', 0.07),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25)),
};
