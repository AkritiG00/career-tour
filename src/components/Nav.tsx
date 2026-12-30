import type { Ref } from 'react';
import s from './Nav.module.css';

export const TOUR = `${import.meta.env.BASE_URL}tour/index.html`;

const LINKS = [
  ['Tour', TOUR],
  ['CV', `${TOUR}#cv`],
  ['Experience', `${TOUR}#experience`],
  ['Solar', `${TOUR}#solar`],
  ['Model district', `${TOUR}#model-district`],
  ['Education', `${TOUR}#education`],
  ['Skills', `${TOUR}#skills`],
  ['Ask me', `${import.meta.env.BASE_URL}gallery/index.html#ask`],
];

export function Nav({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <nav ref={ref} className={`${s.nav} intro`} aria-label="Main">
      <a className={s.name} href={import.meta.env.BASE_URL}>Akriti Gautam</a>
      <div className={`${s.glass} ${s.links}`}>
        {LINKS.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
      </div>
      <a className={`${s.glass} ${s.button}`} href="https://www.linkedin.com/in/akritiiim/" target="_blank" rel="noopener">LinkedIn</a>
    </nav>
  );
}
