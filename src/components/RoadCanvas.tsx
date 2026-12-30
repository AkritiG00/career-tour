import { useEffect, useRef, type RefObject } from 'react';
import s from './RoadCanvas.module.css';

export type Intro = { zoom: number; pixel: number }; // pixel = log2(block size)
export type RoadImages = { bare: ImageBitmap; colour: ImageBitmap };
type Stamp = { x: number; y: number; strength: number; born: number };

const BRUSH_RADIUS = 240; // design px
const MASK_SCALE = 0.5;
const STEP = 0.12; // of the radius
const MOVE_STRENGTH = 0.5;
const REST_STRENGTH = 0.25;
const REST_EVERY = 0.05; // seconds
const FADE = 1.1; // seconds
const MIN_ALPHA = 0.004;

function layerCanvas() {
  const canvas = document.createElement('canvas');
  return { canvas, ctx: canvas.getContext('2d')! };
}

export function RoadCanvas({ images, intro }: { images: RoadImages | null; intro: RefObject<Intro> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!images) return;
    const canvas = canvasRef.current!;
    const hero = canvas.parentElement!;
    const ctx = canvas.getContext('2d')!;
    const layer = layerCanvas();
    const mask = layerCanvas();
    const small = layerCanvas();
    const brush = layerCanvas();
    const touch = matchMedia('(hover: none)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    let W = 0, H = 0, dpr = 1, radius = 0, r = 0;
    let clip = { x: 0, y: 0, w: 0, h: 0 };
    let box = { x: 0, y: 0, w: 0, h: 0 };
    let dirty = true;

    const measure = () => {
      const o = hero.getBoundingClientRect();
      const rel = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height };
      };
      W = o.width;
      H = o.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      clip = rel(clipRef.current!);
      box = rel(imageRef.current!);
      radius = BRUSH_RADIUS * (probeRef.current!.getBoundingClientRect().width / 100);
      for (const c of [canvas, layer.canvas]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      mask.canvas.width = Math.round(W * MASK_SCALE);
      mask.canvas.height = Math.round(H * MASK_SCALE);
      r = Math.max(1, Math.round(radius * MASK_SCALE));
      brush.canvas.width = brush.canvas.height = r * 2;
      const g = brush.ctx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, '#000');
      g.addColorStop(0.45, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      brush.ctx.fillStyle = g;
      brush.ctx.fillRect(0, 0, r * 2, r * 2);
      dirty = true;
    };

    // Pointer path
    let stamps: Stamp[] = [];
    let px = 0, py = 0, lastX = 0, lastY = 0, travel = 0;
    let inside = false, moved = false, lastMove = 0, lastRest = 0;
    const move = (e: MouseEvent) => {
      const o = hero.getBoundingClientRect();
      px = e.clientX - o.left;
      py = e.clientY - o.top;
      if (!inside) { inside = true; lastX = px; lastY = py; travel = 0; }
      moved = true;
      lastMove = performance.now() / 1000;
    };
    const out = (e: MouseEvent) => { if (!e.relatedTarget) inside = moved = false; };

    const addStamps = (now: number) => {
      if (moved) {
        moved = false;
        const step = radius * STEP;
        const dx = px - lastX, dy = py - lastY, dist = Math.hypot(dx, dy);
        if (dist > 0) {
          for (let d = step - travel; d <= dist; d += step) {
            stamps.push({ x: lastX + (dx * d) / dist, y: lastY + (dy * d) / dist, strength: MOVE_STRENGTH, born: now });
          }
          travel = (travel + dist) % step;
        }
        lastX = px;
        lastY = py;
      } else if (inside && now - lastMove >= REST_EVERY && now - lastRest >= REST_EVERY) {
        stamps.push({ x: px, y: py, strength: REST_STRENGTH, born: now });
        lastRest = now;
      }
    };

    let seenZoom = NaN, seenPixel = NaN, raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!canvas.width || !canvas.height || !mask.canvas.width || !mask.canvas.height) return;
      const now = performance.now() / 1000;
      const { zoom, pixel } = intro.current;
      const full = touch.matches || calm.matches;
      if (full) stamps = [];
      else addStamps(now);
      if (!dirty && !stamps.length && zoom === seenZoom && pixel === seenPixel) return;
      dirty = stamps.length > 0; // one more frame after the last stamp goes, to clear it
      seenZoom = zoom;
      seenPixel = pixel;

      const w = box.w * zoom, h = box.h * zoom;
      const x0 = box.x - (w - box.w) / 2, y0 = box.y - (h - box.h) / 2;

      // Colour layer, cut out by the mask
      layer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layer.ctx.clearRect(0, 0, W, H);
      if (full) {
        layer.ctx.drawImage(images.colour, x0, y0, w, h);
      } else if (stamps.length) {
        mask.ctx.clearRect(0, 0, mask.canvas.width, mask.canvas.height);
        stamps = stamps.filter((st) => {
          const a = st.strength * Math.exp(-(now - st.born) / FADE);
          if (a < MIN_ALPHA) return false;
          mask.ctx.globalAlpha = a;
          mask.ctx.drawImage(brush.canvas, st.x * MASK_SCALE - r, st.y * MASK_SCALE - r);
          return true;
        });
        mask.ctx.globalAlpha = 1;
        layer.ctx.drawImage(images.colour, x0, y0, w, h);
        layer.ctx.globalCompositeOperation = 'destination-in';
        layer.ctx.drawImage(mask.canvas, 0, 0, W, H);
        layer.ctx.globalCompositeOperation = 'source-over';
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath();
      ctx.rect(clip.x, clip.y, clip.w, clip.h);
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(images.bare, x0, y0, w, h);
      ctx.drawImage(layer.canvas, 0, 0, W, H);

      const block = 2 ** pixel;
      if (block > 1.01) {
        const sw = Math.ceil(W / block), sh = Math.ceil(H / block);
        small.canvas.width = sw;
        small.canvas.height = sh;
        small.ctx.imageSmoothingQuality = 'high';
        small.ctx.drawImage(canvas, 0, 0, W / block, H / block);
        ctx.clearRect(0, 0, W, H);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small.canvas, 0, 0, sw * block, sh * block);
      }
      ctx.restore();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    measure();
    addEventListener('mousemove', move);
    addEventListener('mouseout', out);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener('mousemove', move);
      removeEventListener('mouseout', out);
    };
  }, [images, intro]);

  return (
    <>
      <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
      <div ref={clipRef} className={s.clip}><div ref={imageRef} className={s.image} /></div>
      <div ref={probeRef} className={s.probe} />
    </>
  );
}
