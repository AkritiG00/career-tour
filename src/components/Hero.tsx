import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { loadImages } from '../lib/loadImages';
import { Nav, TOUR } from './Nav';
import { RoadCanvas, type Intro, type RoadImages } from './RoadCanvas';
import s from './Hero.module.css';

const LINE_1 = 'From zoology';
const LINE_2 = 'to operations.';

const START_ZOOM = 2.6;
const START_PIXEL = 6; // log2(64)
const FONT_WAIT = 3000; // ms
const FONTS = ['italic 400 1em "Instrument Serif"', '400 1em "Instrument Sans"', '500 1em "Instrument Sans"'];

const chars = (text: string) => [...text].map((c, i) => <span key={i} className={`${s.char} intro`}>{c}</span>);
const calmQuery = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function fontsReady() {
  const fonts = Promise.allSettled(FONTS.map((f) => document.fonts.load(f)));
  return Promise.race([fonts, new Promise((done) => setTimeout(done, FONT_WAIT))]);
}

export function Hero() {
  const [images, setImages] = useState<RoadImages | null>(null);
  const intro = useRef<Intro>({ zoom: START_ZOOM, pixel: START_PIXEL });
  const root = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const line1 = useRef<HTMLSpanElement>(null);
  const line2 = useRef<HTMLSpanElement>(null);
  const lead = useRef<HTMLParagraphElement>(null);
  const action = useRef<HTMLParagraphElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLParagraphElement>(null);
  const digits = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const abort = new AbortController();
    const calm = calmQuery();
    const count = { value: 0 };
    const show = () => { digits.current!.textContent = String(Math.round(count.value * 100)).padStart(2, '0'); };
    intro.current = calm ? { zoom: 1, pixel: 0 } : { zoom: START_ZOOM, pixel: START_PIXEL };
    show();

    let follow: ((v: number) => void) | undefined;
    const ctx = gsap.context(() => {
      follow = gsap.quickTo(count, 'value', { duration: 0.4, ease: 'power1.out', onUpdate: show });
    });

    const play = () => {
      gsap.killTweensOf(count);
      const tl = gsap.timeline();
      if (calm) {
        tl.set(counter.current, { opacity: 0 }).to(root.current!.querySelectorAll('.intro'), { opacity: 1, duration: 0.3 });
        return;
      }
      tl.to(count, { value: 1, duration: 0.8, ease: 'power1.out', onUpdate: show }, 0);
      tl.to(intro.current, { zoom: 1, duration: 0.9, ease: 'expo.out' }, 0);
      tl.to(intro.current, { pixel: 0, duration: 1, ease: 'none' }, 0);
      tl.to(counter.current, { opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.85);

      const blurIn = (el: Element | null, at: number, blur: number, duration: number) =>
        tl.fromTo(el, { opacity: 0, filter: `blur(${blur}px)` }, { opacity: 1, filter: 'blur(0px)', duration, ease: 'power2.out', clearProps: 'filter' }, at);
      blurIn(nav.current, 1, 8, 0.5);
      for (const line of [line1.current!, line2.current!]) {
        tl.fromTo(
          line.children,
          { opacity: 0, filter: 'blur(18px)', xPercent: -30 },
          { opacity: 1, filter: 'blur(0px)', xPercent: 0, duration: 0.8, ease: 'power2.out', stagger: 0.035, clearProps: 'filter,transform' },
          1.3,
        );
      }
      blurIn(lead.current, 2.1, 10, 0.6);
      blurIn(bar.current, 2.5, 10, 0.6);
      blurIn(action.current, 2.7, 10, 0.6);
      blurIn(cta.current, 2.85, 10, 0.6);
    };

    const base = import.meta.env.BASE_URL;
    const road = loadImages([`${base}road-bare.webp`, `${base}road-colour.webp`], (p) => { if (!abort.signal.aborted) follow?.(p * 0.9); }, abort.signal)
      .then(([bare, colour]) => ({ bare, colour }))
      .catch((error: unknown) => {
        if (!abort.signal.aborted) console.error('The road images did not load.', error);
        return null;
      });

    void Promise.all([road, fontsReady()]).then(([loaded]) => {
      if (abort.signal.aborted) return;
      setImages(loaded);
      ctx.add(play);
    });

    return () => {
      abort.abort();
      ctx.revert();
    };
  }, []);

  return (
    <main ref={root} className={s.hero}>
      <RoadCanvas images={images} intro={intro} />
      <Nav ref={nav} />

      <div className={s.top}>
        <h1 className={s.headline} aria-label={`${LINE_1} ${LINE_2}`}>
          <span ref={line1} className={s.serif} aria-hidden="true">{chars(LINE_1)}</span>
          <span ref={line2} className={s.sans} aria-hidden="true">{chars(LINE_2)}</span>
        </h1>
        <p ref={lead} className={`${s.body} ${s.lead} intro`}>
          A two-minute walk from an M.Sc. in Zoology to solar operations across 3,000+ sites.
        </p>
      </div>

      <div className={s.action}>
        <p ref={action} className={`${s.body} intro`}>
          I traced 80% of trouble tickets to recurring issues at 53 sites, then fixed the root causes.
        </p>
        <a ref={cta} className={`${s.cta} intro`} href={TOUR}>Take the tour</a>
      </div>

      <div ref={bar} className={`${s.bar} intro`}>
        <a className={s.cvLink} href={`${TOUR}#cv`}><span className={s.arrow} aria-hidden="true">→</span>Read the full CV</a>
        <span>2021–26</span>
      </div>

      <p ref={counter} className={s.counter} aria-hidden="true"><span ref={digits}>00</span><span className={s.percent}>%</span></p>
    </main>
  );
}
