import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CHAPTERS, COUNT, mod, PANELS, PERSON } from './data';
import { makeRig, RigContext } from './rig';
import { panelTexture, shadowTexture, signTexture, TEXTURE_STEPS } from './textures';
import { Scene, type Textures } from './Scene';
import { Chat } from './Chat';
import { Drawer, Hud, Loader, PlainGallery, PlayBar, Select } from './Overlay';
import { CAST, character, type Who } from './voxel';
import { play, setSound, wake } from './sound';

const WHEEL = 0.0055; // stops per pixel of wheel travel
const STICK = 55; // pixels of drag for full speed
const FONT = '"Host Grotesk Variable"';
const CHAT_SHIFT = 170; // pixels the picture slides left when the chat is open on a wide screen
const KEYS: Record<string, [number, number]> = { arrowup: [0, 1], w: [0, 1], arrowdown: [0, -1], s: [0, -1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };

const hasWebGL = () => {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
};
const nextFrame = () => new Promise<void>((r) => setTimeout(r, 0));

export function App() {
  const [webgl] = useState(hasWebGL);
  return webgl ? <Gallery /> : <PlainGallery />;
}

function Gallery() {
  const rig = useMemo(makeRig, []);
  const stage = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const [who, setWho] = useState<Who>('recruiter');
  const [playing, setPlaying] = useState(false);
  const [stars, setStars] = useState<Set<number>>(() => new Set());
  const [muted, setMuted] = useState(false);
  const [hint, setHint] = useState(true);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const [progress, setProgress] = useState(0);
  const [textures, setTextures] = useState<Textures | null>(null);
  const [ready, setReady] = useState(false);

  // Build everything one piece at a time, so the loading bar can move
  useEffect(() => {
    let live = true;
    const made: { dispose(): void }[] = [];
    void (async () => {
      await Promise.race([Promise.allSettled([500, 700, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`))), new Promise((r) => setTimeout(r, 3000))]);
      const scale = Math.min(screen.width, screen.height) < 700 ? 0.667 : 1;
      const t: Textures = { panels: [], signs: [], shadow: shadowTexture() };
      made.push(t.shadow);
      let n = 0;
      const tick = async () => { setProgress(++n / (TEXTURE_STEPS + CAST.length)); await nextFrame(); };
      for (const c of CAST) { if (!live) return; character(c.id); await tick(); }
      for (const p of PANELS) { if (!live) return; const x = panelTexture(p, 8, scale); made.push(x); t.panels.push(x); await tick(); }
      for (let c = 0; c < CHAPTERS.length; c++) { if (!live) return; const x = signTexture(c, 8); made.push(x); t.signs.push(x); await tick(); }
      if (live) setTextures(t);
    })();
    return () => { live = false; made.forEach((x) => x.dispose()); };
  }, []);

  const begin = useCallback(() => {
    if (rig.stage.to) return;
    rig.stage.to = 1;
    setPlaying(true);
    wake();
    play.start();
  }, [rig]);
  const close = useCallback(() => { rig.focus.to = 0; setOpen(false); }, [rig]);

  /** Walk the shortest way round to a panel. */
  const go = useCallback((i: number) => {
    const from = Math.round(rig.player.a), half = Math.floor(COUNT / 2);
    const goal = from + mod(i - from + half) - half;
    rig.player.goal = goal;
    rig.lastInput = 0;
    if (rig.focus.to) rig.turn.to = goal;
    return goal;
  }, [rig]);
  const stepBy = useCallback((d: number) => {
    const p = rig.player;
    p.goal = Math.round(rig.focus.to ? rig.turn.to : p.goal ?? p.a) + d;
    rig.lastInput = 0;
    if (rig.focus.to) rig.turn.to = p.goal;
  }, [rig]);
  const pick = useCallback((i: number) => {
    if (!rig.stage.to) return;
    const goal = go(i);
    rig.hover = null; rig.focus.to = 1; rig.turn.to = goal;
    setChat(false); setOpen(true); play.open();
  }, [rig, go]);
  const jump = useCallback(() => { const p = rig.player; if (p.y === 0 && !rig.focus.to) { p.vy = 8; play.jump(); } }, [rig]);
  const openChat = useCallback(() => { begin(); close(); setChat(true); }, [close, begin]);
  const walkTo = useCallback((i: number) => { if (!rig.focus.to) go(i); }, [rig, go]);
  const choose = useCallback((w: Who) => { wake(); play.pick(); setWho(w); }, []);
  const collect = useCallback((i: number) => {
    setStars((s) => {
      if (s.has(i)) return s;
      const n = new Set(s).add(i);
      queueMicrotask(n.size === COUNT ? play.win : play.star);
      return n;
    });
  }, []);

  useEffect(() => { rig.shift = chat ? CHAT_SHIFT : 0; }, [rig, chat]);
  useEffect(() => { setSound(!muted); }, [muted]);
  useEffect(() => { if (stars.size >= 3) setHint(false); }, [stars]);
  useEffect(() => { if (ready && location.hash === '#ask') openChat(); }, [ready, openChat]);

  // Drag anywhere to walk (a joystick that appears under your thumb). The wheel walks too.
  useEffect(() => {
    const el = stage.current!, knob = stick.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || !rig.stage.to) return;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      const stops = Math.max(-1.5, Math.min(1.5, (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit * WHEEL));
      if (!stops) return;
      if (rig.focus.to) close();
      rig.player.goal = (rig.player.goal ?? rig.player.a) + stops;
      rig.dir = Math.sign(stops);
      rig.lastInput = performance.now() / 1000;
    };
    let id = -1, x = 0, y = 0;
    const down = (e: PointerEvent) => {
      (document.activeElement as HTMLElement | null)?.blur?.();
      if (e.isPrimary && rig.stage.to) { id = e.pointerId; x = e.clientX; y = e.clientY; }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x, dy = e.clientY - y, d = Math.hypot(dx, dy);
      if (d < 10 && knob.style.opacity !== '1') return;
      if (rig.focus.to) { if (d > 40) close(); return; }
      const k = Math.min(1, d / STICK) / (d || 1);
      rig.player.stick.x = dx * k;
      rig.player.stick.y = -dy * k;
      knob.style.opacity = '1';
      knob.style.transform = `translate(${x}px, ${y}px)`;
      (knob.firstElementChild as HTMLElement).style.transform = `translate(${dx * k * 34}px, ${dy * k * 34}px)`;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      rig.player.stick.x = rig.player.stick.y = 0;
      knob.style.opacity = '0';
    };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
  }, [rig, close]);

  useEffect(() => {
    const held = new Set<string>();
    const apply = () => {
      let x = 0, y = 0;
      held.forEach((k) => { x += KEYS[k][0]; y += KEYS[k][1]; });
      rig.player.keys.x = Math.sign(x);
      rig.player.keys.y = Math.sign(y);
    };
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !ready) return;
      const el = e.target as HTMLElement, key = e.key.toLowerCase();
      if (key === 'escape') { if (chat) setChat(false); else close(); return; }
      if (el.closest?.('textarea, input')) return; // typing a question
      const button = el.closest?.('a, button');
      if (!playing) {
        const i = CAST.findIndex((c) => c.id === who), d = key === 'arrowright' || key === 'd' ? 1 : key === 'arrowleft' || key === 'a' ? -1 : 0;
        if (d) { choose(CAST[(i + d + CAST.length) % CAST.length].id); e.preventDefault(); }
        else if (key === 'enter' && !button) { begin(); e.preventDefault(); }
        return;
      }
      if (open) {
        if (key === 'arrowright') stepBy(1); else if (key === 'arrowleft') stepBy(-1); else return;
      } else if (KEYS[key]) { held.add(key); apply(); }
      else if (key === ' ' && !button) { if (!e.repeat) jump(); }
      else if (key === 'e' || (key === 'enter' && !button)) pick(mod(Math.round(rig.player.a)));
      else return;
      e.preventDefault(); // also stops Enter from pressing the drawer button that has just taken focus
    };
    const up = (e: KeyboardEvent) => { if (held.delete(e.key.toLowerCase())) apply(); };
    const clear = () => { held.clear(); apply(); };
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', clear);
    return () => { clear(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear); };
  }, [rig, ready, playing, who, open, chat, stepBy, close, pick, jump, choose, begin]);

  return (
    <main className="relative h-full overflow-hidden">
      <div ref={stage} className="absolute inset-0 touch-none select-none" aria-hidden="true">
        {textures && (
          <Canvas
            shadows="percentage" dpr={[1, 1.75]} flat gl={{ antialias: true, powerPreference: 'high-performance' }}
            camera={{ fov: 42, near: 0.1, far: 60, position: [0, 4.75, 6.6] }}
            onCreated={({ gl, scene, camera }) => { gl.compile(scene, camera); textures.panels.forEach((t) => gl.initTexture(t)); requestAnimationFrame(() => requestAnimationFrame(() => setReady(true))); }}
            onPointerMissed={(e) => { if (e.type === 'click' && rig.focus.to) close(); }}
          >
            <RigContext value={rig}>
              <Scene textures={textures} active={active} open={open} onPick={pick} onStop={setActive} onStar={collect} who={who} playing={playing} stars={stars} />
            </RigContext>
          </Canvas>
        )}
        <div ref={stick} className="pointer-events-none absolute top-0 left-0 opacity-0">
          <div className="absolute -top-7 -left-7 z-10 size-14 rounded-full bg-white/90" />
          <div className="absolute -top-14 -left-14 size-28 rounded-full border-4 border-white/70 bg-ink/20" />
        </div>
      </div>

      {playing ? (
        <>
          <h1 className={`pointer-events-none absolute top-5 left-5 z-10 hidden rounded-full bg-paper px-5 py-2 text-xl font-bold tracking-tight md:block ${open ? 'opacity-0' : ''}`}>{PERSON.name}</h1>
          <Hud active={active} stars={stars.size} onStep={stepBy} onGo={go} onTalk={() => pick(COUNT - 1)} />
          <PlayBar active={active} stars={stars.size} hint={hint} muted={muted} hidden={open || (chat && innerWidth < 768)} onRead={() => pick(active)} onJump={jump} onMute={() => setMuted((m) => !m)} />
          <Chat open={chat} hidden={open} onOpen={openChat} onClose={() => setChat(false)} onTurn={walkTo} onShow={pick} />
          <Drawer active={active} open={open} onClose={close} />
        </>
      ) : ready && <Select who={who} onWho={choose} onStart={begin} onAsk={openChat} />}
      <Loader progress={progress} done={ready} />
    </main>
  );
}
