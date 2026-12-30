import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CHAPTERS, COUNT, mod, PANELS, PERSON } from './data';
import { makeRig, RigContext } from './rig';
import { panelTexture, shadowTexture, signTexture, TEXTURE_STEPS } from './textures';
import { Scene, type Textures } from './Scene';
import { Chat } from './Chat';
import { Drawer, Hud, Loader, PlainGallery } from './Overlay';

const WHEEL = 0.0055; // stops per pixel of wheel travel
const SWIPE = 0.0075; // stops per pixel of swipe
const FONT = '"Host Grotesk Variable"';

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
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(() => location.hash === '#ask' || innerWidth >= 1024) // chat first, except on phones, where it would cover the gallery;
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [textures, setTextures] = useState<Textures | null>(null);
  const [ready, setReady] = useState(false);

  // Draw the panel artwork one piece at a time, so the loading bar can move
  useEffect(() => {
    let live = true;
    const made: { dispose(): void }[] = [];
    void (async () => {
      await Promise.race([Promise.allSettled([500, 700, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`))), new Promise((r) => setTimeout(r, 3000))]);
      const scale = Math.min(screen.width, screen.height) < 700 ? 0.667 : 1;
      const t: Textures = { panels: [], signs: [], shadow: shadowTexture() };
      made.push(t.shadow);
      let n = 0;
      const tick = async () => { setProgress(++n / TEXTURE_STEPS); await nextFrame(); };
      for (const p of PANELS) { if (!live) return; const x = panelTexture(p, 8, scale); made.push(x); t.panels.push(x); await tick(); }
      for (let c = 0; c < CHAPTERS.length; c++) { if (!live) return; const x = signTexture(c, 8); made.push(x); t.signs.push(x); await tick(); }
      if (live) setTextures(t);
    })();
    return () => { live = false; made.forEach((x) => x.dispose()); };
  }, []);

  const begin = useCallback(() => { rig.moved = true; setStarted(true); }, [rig]);
  const close = useCallback(() => { rig.focus.to = 0; setOpen(false); }, [rig]);

  /** Turn the shortest way round to a panel. */
  const go = useCallback((i: number) => {
    begin();
    const from = Math.round(rig.turn.to);
    const half = Math.floor(COUNT / 2);
    rig.turn.to = from + mod(i - from + half) - half;
    rig.lastInput = 0;
  }, [rig, begin]);

  const stepBy = useCallback((d: number) => { begin(); rig.turn.to = Math.round(rig.turn.to) + d; rig.lastInput = 0; }, [rig, begin]);
  const pick = useCallback((i: number) => { go(i); rig.hover = null; rig.focus.to = 1; setChat(false); setOpen(true); }, [rig, go]);

  const openChat = useCallback(() => { close(); begin(); setChat(true); }, [close, begin]);
  const turnTo = useCallback((i: number) => { if (!rig.focus.to) go(i); }, [rig, go]);

  // Wheel and swipe walk along the wall
  useEffect(() => {
    const el = stage.current!;
    const travel = (stops: number) => {
      if (!stops) return;
      begin();
      if (rig.focus.to) close();
      rig.turn.to += Math.max(-1.5, Math.min(1.5, stops));
      rig.dir = Math.sign(stops);
      rig.lastInput = performance.now() / 1000;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey) return;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      travel((Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit * WHEEL);
    };
    let id = -1, x = 0, y = 0, moved = 0;
    const down = (e: PointerEvent) => { if (e.isPrimary) { id = e.pointerId; x = e.clientX; y = e.clientY; moved = 0; } };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = x - e.clientX, dy = y - e.clientY;
      x = e.clientX; y = e.clientY;
      moved += Math.hypot(dx, dy);
      if (moved > 8) travel((Math.abs(dx) > Math.abs(dy) ? dx : dy) * SWIPE);
    };
    const up = (e: PointerEvent) => { if (e.pointerId === id) id = -1; };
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
  }, [rig, begin, close]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && chat) { setChat(false); return; }
      if ((e.target as HTMLElement).closest?.('textarea, input')) return; // typing a question
      const onControl = (e.target as HTMLElement).closest?.('a, button');
      if (e.key === 'ArrowRight' || (e.key === 'ArrowDown' && !open)) stepBy(1);
      else if (e.key === 'ArrowLeft' || (e.key === 'ArrowUp' && !open)) stepBy(-1);
      else if (e.key === 'Escape') close();
      else if (e.key === 'Enter' && !onControl) pick(mod(Math.round(rig.turn.to)));
      else return;
      e.preventDefault(); // also stops Enter from pressing the drawer button that has just taken focus
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [rig, open, chat, stepBy, close, pick]);

  return (
    <main className="relative h-full overflow-hidden">
      <div ref={stage} className="absolute inset-0 touch-none select-none" aria-hidden="true">
        {textures && (
          <Canvas
            shadows="percentage" dpr={[1, 1.75]} flat gl={{ antialias: true, powerPreference: 'high-performance' }}
            camera={{ fov: 42, near: 0.1, far: 60, position: [0, 4.5, 8] }}
            onCreated={({ gl, scene, camera }) => { gl.compile(scene, camera); textures.panels.forEach((t) => gl.initTexture(t)); requestAnimationFrame(() => requestAnimationFrame(() => setReady(true))); }}
            onPointerMissed={(e) => { if (e.type === 'click' && rig.focus.to) close(); }}
          >
            <RigContext value={rig}>
              <Scene textures={textures} active={active} open={open} onPick={pick} onStop={setActive} />
            </RigContext>
          </Canvas>
        )}
      </div>

      <header className={`pointer-events-none absolute bottom-[78px] left-4 z-10 transition-opacity duration-500 md:bottom-4 md:left-7 ${open ? 'opacity-0' : chat ? 'opacity-0 md:opacity-100' : ''}`}>
        <h1 className="text-2xl leading-none font-bold tracking-tight md:text-3xl">{PERSON.name}</h1>
        <p className="mt-1 hidden text-base font-medium md:block">{PERSON.line}</p>
        <p className={`mt-0.5 text-base transition-opacity duration-500 ${started ? 'opacity-0' : ''}`}><span className="hidden md:inline">Scroll to walk the wall. Click a panel to step closer.</span></p>
      </header>

      <button type="button" onClick={() => pick(active)} className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-30 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white">
        Open panel: {PANELS[active].title.replace('\n', ' ')}
      </button>

      <Hud active={active} onStep={stepBy} onGo={go} onTalk={() => pick(COUNT - 1)} />
      <Chat open={chat} hidden={open} onOpen={openChat} onClose={() => setChat(false)} onTurn={turnTo} onShow={pick} />
      <Drawer active={active} open={open} onClose={close} />
      <Loader progress={progress} done={ready} />
    </main>
  );
}
