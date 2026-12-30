import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CHAPTERS, COUNT, pad, PANELS, PERSON } from './data';

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`size-5 ${flip ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} onClick={onClick} className="grid size-11 place-items-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25">{children}</button>;
}

/** Plan view of the room: one mark per panel, and a wedge for where you are looking. */
function MiniMap({ active, onGo }: { active: number; onGo: (i: number) => void }) {
  const turn = (active * 360) / COUNT;
  return (
    <svg viewBox="-50 -50 100 100" className="size-16 shrink-0" aria-hidden="true">
      <circle r="33" fill="rgb(255 85 0 / 0.35)" />
      <g style={{ transform: `rotate(${turn}deg)`, transition: 'transform 500ms cubic-bezier(.22,1,.36,1)' }}><path d="M0 0L-15-33A36 36 0 0 1 15-33Z" fill="rgb(255 255 255 / 0.4)" /></g>
      <circle r="5" fill="#ffc53d" />
      {PANELS.map((p, i) => (
        <g key={p.art} transform={`rotate(${(i * 360) / COUNT})`} onClick={() => onGo(i)} className="cursor-pointer">
          <rect x="-6" y="-50" width="12" height="16" fill="transparent" />
          <rect x="-5.4" y="-45" width="10.8" height={i === active ? 8 : 5} rx="2" fill={i === active ? '#ffc53d' : p.chapter === PANELS[active].chapter ? '#fff' : 'rgb(255 255 255 / 0.4)'} />
        </g>
      ))}
    </svg>
  );
}

export function Hud({ active, onStep, onGo, onTalk }: { active: number; onStep: (d: number) => void; onGo: (i: number) => void; onTalk: () => void }) {
  const chapter = PANELS[active].chapter;
  return (
    <aside aria-label="Gallery controls" className="glass absolute top-3 right-3 z-20 w-[calc(100%-1.5rem)] rounded-3xl p-3 text-white md:top-5 md:right-5 md:w-[400px] md:p-4">
      <div className="flex items-center gap-1">
        <a href={PERSON.linkedin} target="_blank" rel="noopener" className="flex h-11 items-center rounded-full px-3 font-medium transition-colors hover:bg-white/15">LinkedIn</a>
        <a href={PERSON.github} target="_blank" rel="noopener" className="flex h-11 items-center rounded-full px-3 font-medium transition-colors hover:bg-white/15">GitHub</a>
        <button type="button" onClick={onTalk} className="ml-auto h-11 rounded-full bg-marigold px-5 font-semibold text-ink transition-colors hover:bg-white">Let’s Talk</button>
      </div>
      <div className="mt-2 flex items-center gap-3 md:mt-3">
        <MiniMap active={active} onGo={onGo} />
        <p className="min-w-0 flex-1 leading-tight" aria-live="polite">
          <span className="block tabular-nums text-white/80">{pad(active + 1)} / {pad(COUNT)}</span>
          <span className="block text-lg font-semibold">{CHAPTERS[chapter]}</span>
        </p>
        <RoundButton label="Previous panel" onClick={() => onStep(-1)}><Arrow flip /></RoundButton>
        <RoundButton label="Next panel" onClick={() => onStep(1)}><Arrow /></RoundButton>
      </div>
      <nav aria-label="Chapters" className="mt-1 flex gap-1.5">
        {CHAPTERS.map((name, c) => (
          <button key={name} type="button" aria-label={`Go to ${name}`} title={name} aria-current={c === chapter ? 'step' : undefined} onClick={() => onGo(c * 3)} className="group h-7 flex-1">
            <span className={`block h-1.5 rounded-full transition-colors ${c === chapter ? 'bg-marigold' : 'bg-white/30 group-hover:bg-white/70'}`} />
          </button>
        ))}
      </nav>
    </aside>
  );
}

/** The address is shown as text too, because email links do nothing on computers without a mail app. */
function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(PERSON.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => {});
  };
  return (
    <div className="mt-5">
      {PERSON.email && (
        <>
          <p className="font-semibold">Email</p>
          <div className="mt-1 mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[#ffe3d1] py-1 pr-1 pl-4">
            <span className="min-w-0 break-all select-all">{PERSON.email}</span>
            <button type="button" onClick={copy} className="h-11 shrink-0 rounded-xl px-3 font-semibold transition-colors hover:bg-white" aria-live="polite">{copied ? 'Copied' : 'Copy'}</button>
          </div>
        </>
      )}
      <div className="flex flex-wrap gap-2">
        {PERSON.email && <a href={`mailto:${PERSON.email}`} className="flex h-12 items-center rounded-full bg-[#c23d00] px-6 font-semibold text-white transition-colors hover:bg-ink">Email me</a>}
        <a href={PERSON.linkedin} target="_blank" rel="noopener" className="flex h-12 items-center rounded-full border border-ink/30 px-6 font-semibold transition-colors hover:border-ink hover:bg-white">LinkedIn</a>
      </div>
    </div>
  );
}

export function Drawer({ active, open, onClose }: { active: number; open: boolean; onClose: () => void }) {
  const p = PANELS[active];
  const back = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) back.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { card.current?.scrollTo(0, 0); }, [active]);
  return (
    <section
      aria-label="Panel details" aria-hidden={!open} inert={!open}
      className={`absolute z-10 flex flex-col overflow-hidden rounded-3xl bg-paper text-ink shadow-2xl shadow-orange-950/40 transition-[translate,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none
        inset-x-3 bottom-3 h-[47svh] md:inset-x-auto md:top-[218px] md:right-5 md:bottom-5 md:h-auto md:w-[400px]
        ${open ? '' : 'pointer-events-none translate-y-[110%] opacity-0 md:translate-x-[110%] md:translate-y-0'}`}
    >
      <div ref={card} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:p-7">
        <p className="font-medium text-[#a83600]">{CHAPTERS[p.chapter]}</p>
        <h2 className="mt-1 text-[28px] leading-[1.05] font-bold tracking-tight md:text-4xl">{p.title.replace('\n', ' ')}</h2>
        <p className="mt-3 text-[17px] leading-relaxed">{p.summary}</p>
        {p.metrics.length > 0 && (
          <dl className="mt-5 border-t border-ink/15">
            {p.metrics.map(([value, label]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 border-b border-ink/15 py-2.5">
                <dt className="leading-snug">{label}</dt>
                <dd className="shrink-0 text-xl font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-4"><span className="font-semibold">Role:</span> {p.role}</p>
        {p.contact && <Contact />}
      </div>
      <div className="border-t border-ink/10 p-3 md:p-4">
        <button ref={back} type="button" onClick={onClose} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold text-white transition-colors hover:bg-[#c23d00]"><Arrow flip />Back to Gallery</button>
      </div>
    </section>
  );
}

export function Loader({ progress, done }: { progress: number; done: boolean }) {
  return (
    <div role="status" aria-label="Loading the gallery" className={`absolute inset-0 z-30 grid place-items-center bg-wall transition-opacity duration-700 ${done ? 'pointer-events-none opacity-0' : ''}`}>
      <div className="w-64">
        <p className="text-2xl font-bold">{PERSON.name}</p>
        <p className="mt-1">Hanging the pictures</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-ink/20"><div className="h-full origin-left rounded-full bg-ink" style={{ transform: `scaleX(${progress})` }} /></div>
      </div>
    </div>
  );
}

/** Shown if the browser cannot run WebGL: same content, plain page. */
export function PlainGallery() {
  return (
    <main className="h-full overflow-y-auto px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold">{PERSON.name}</h1>
        <p className="mt-2 text-lg">{PERSON.line}. This browser cannot show the 3D gallery, so here is everything on its walls.</p>
        {PANELS.map((p) => (
          <article key={p.art} className="mt-6 rounded-3xl bg-paper p-6">
            <p className="font-medium text-[#a83600]">{CHAPTERS[p.chapter]}</p>
            <h2 className="text-2xl font-bold">{p.title.replace('\n', ' ')}</h2>
            <p className="mt-2">{p.summary}</p>
            <ul className="mt-3">{p.metrics.map(([v, l]) => <li key={l}><b>{v}</b> {l}</li>)}</ul>
          </article>
        ))}
        <article className="mt-6 rounded-3xl bg-paper p-6"><Contact /></article>
      </div>
    </main>
  );
}
