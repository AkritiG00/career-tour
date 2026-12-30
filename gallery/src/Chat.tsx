import { useEffect, useRef, useState } from 'react';
import { COUNT, PERSON } from './data';
import { reply, STARTERS, type Reply } from './knowledge';

type Message = { from: 'you'; text: string } | ({ from: 'guide' } & Reply);

const WELCOME: Message = {
  from: 'guide', id: 'welcome', next: STARTERS,
  text: 'Hi, I’m Akriti’s guide. Ask me about her projects, skills or experience, or paste a job description to see how she matches.',
};

const Send = () => <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>;

export function Chat({ open, onOpen, onClose, onTurn, onShow, hidden }: {
  open: boolean; hidden: boolean;
  onOpen: () => void; onClose: () => void;
  onTurn: (panel: number) => void; // turn the wall to a panel
  onShow: (panel: number) => void; // step up to it
}) {
  const [log, setLog] = useState<Message[]>([WELCOME]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) input.current?.focus({ preventScroll: true }); // not on first load
    wasOpen.current = open;
  }, [open]);
  useEffect(() => {
    // Show the start of a new answer, not its end
    const el = list.current, items = el?.querySelectorAll<HTMLElement>('[data-you]');
    if (el && items?.length) el.scrollTo({ top: items[items.length - 1].offsetTop - 12, behavior: 'smooth' });
  }, [log, thinking]);

  const ask = (text: string) => {
    const q = text.trim();
    if (!q || thinking) return;
    if (!open) onOpen();
    setDraft('');
    setLog((l) => [...l, { from: 'you', text: q }]);
    setThinking(true);
    const last = [...log].reverse().find((m) => m.from === 'guide');
    timer.current = window.setTimeout(() => {
      const r = reply(q, last && last.from === 'guide' ? last.id : undefined);
      setLog((l) => [...l, { from: 'guide', ...r }]);
      setThinking(false);
      if (r.panel !== undefined) onTurn(r.panel);
    }, 450);
  };

  return (
    <section
      aria-label="Ask about Akriti" aria-hidden={hidden} inert={hidden}
      className={`absolute inset-x-3 bottom-3 z-20 flex flex-col overflow-hidden rounded-3xl bg-paper text-ink shadow-2xl shadow-orange-950/40 transition-[opacity,translate] duration-300 motion-reduce:transition-none md:inset-x-auto md:right-5 md:bottom-5 md:w-[400px]
        ${open ? 'h-[62svh] md:top-[218px] md:h-auto' : ''} ${hidden ? 'pointer-events-none translate-y-6 opacity-0' : ''}`}
    >
      {open && (
        <>
          <div className="flex items-center justify-between border-b border-ink/10 py-2 pr-2 pl-5">
            <h2 className="font-semibold">Ask about Akriti</h2>
            <button type="button" onClick={onClose} aria-label="Close chat" className="grid size-11 place-items-center rounded-full transition-colors hover:bg-ink/10">
              <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div ref={list} role="log" aria-live="polite" className="relative min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
            {log.map((m, i) => m.from === 'you'
              ? <p key={i} data-you className="ml-auto line-clamp-6 w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 whitespace-pre-line text-white">{m.text}</p>
              : (
                <div key={i} className="max-w-[94%]">
                  <p className="rounded-2xl rounded-bl-md bg-[#ffe3d1] px-4 py-3 leading-relaxed whitespace-pre-line">{m.text}</p>
                  {(m.panel !== undefined || m.ask) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.panel !== undefined && m.panel < COUNT && <button type="button" onClick={() => onShow(m.panel!)} className="min-h-11 rounded-full bg-[#c23d00] px-4 font-semibold text-white transition-colors hover:bg-ink">Show me on the wall</button>}
                      {m.ask && PERSON.email && <a href={`mailto:${PERSON.email}`} className="flex min-h-11 items-center rounded-full bg-ink px-4 font-semibold text-white transition-colors hover:bg-[#c23d00]">Email Akriti</a>}
                      {m.ask && <a href={PERSON.linkedin} target="_blank" rel="noopener" className="flex min-h-11 items-center rounded-full border border-ink/30 px-4 font-semibold transition-colors hover:border-ink hover:bg-white">LinkedIn</a>}
                    </div>
                  )}
                  {i === log.length - 1 && !thinking && m.next && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.next.map((q) => <button key={q} type="button" onClick={() => ask(q)} className="min-h-11 rounded-full border border-ink/25 px-4 text-left transition-colors hover:border-ink hover:bg-white">{q}</button>)}
                    </div>
                  )}
                </div>
              ))}
            {thinking && <p aria-label="Looking it up" className="flex w-fit gap-1.5 rounded-2xl rounded-bl-md bg-[#ffe3d1] px-4 py-4">{[0, 1, 2].map((d) => <i key={d} className="size-2 animate-bounce rounded-full bg-ink/60 motion-reduce:animate-none" style={{ animationDelay: `${d * 120}ms` }} />)}</p>}
          </div>
        </>
      )}
      <form onSubmit={(e) => { e.preventDefault(); ask(draft); }} className={`flex items-end gap-2 p-2 ${open ? 'border-t border-ink/10' : ''}`}>
        <textarea
          ref={input} id="question" rows={1} value={draft} maxLength={8000} aria-label="Your question" placeholder={open ? 'Ask, or paste a job description' : 'Ask me anything about Akriti'}
          onChange={(e) => setDraft(e.target.value)} onFocus={() => { if (!open) onOpen(); }}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(draft); } }}
          className="field-sizing-content max-h-28 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-ink/65"
        />
        <button type="submit" aria-label="Send question" disabled={!draft.trim() || thinking} className="grid size-11 shrink-0 place-items-center rounded-full bg-marigold transition-colors enabled:hover:bg-ink enabled:hover:text-white disabled:opacity-50"><Send /></button>
      </form>
    </section>
  );
}
