import { useEffect, useRef } from 'react';
import s from './Cursor.module.css';

const FOLLOW = 18; // higher = tighter follow

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    let tx = 0, ty = 0, x = 0, y = 0, seen = false, last = 0, raf = 0;
    const move = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; root.classList.add('custom-cursor'); }
      el.style.opacity = '1';
    };
    const out = (e: MouseEvent) => { if (!e.relatedTarget) el.style.opacity = '0'; };
    const tick = (now: number) => {
      const k = 1 - Math.exp(-FOLLOW * Math.min(0.05, (now - last) / 1000));
      last = now;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener('mousemove', move);
    addEventListener('mouseout', out);
    raf = requestAnimationFrame(tick);
    return () => {
      removeEventListener('mousemove', move);
      removeEventListener('mouseout', out);
      cancelAnimationFrame(raf);
      root.classList.remove('custom-cursor');
      el.style.opacity = '0';
    };
  }, []);
  return <div ref={ref} className={s.cursor} aria-hidden="true" />;
}
