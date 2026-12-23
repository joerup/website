import Link from 'next/link';
import { useEffect, useRef } from 'react';
import about from '../../../data/about.json';
import apps from '../../../data/apps.json';
import research from '../../../data/research.json';
import Era from './era';
import Princeton from './princeton';
import Timetable from './timetable';

// What opens when an app, a paper, the station or the notice board is clicked: a card with the app's pictures, a stapled paper from the
// library, the station's departure board (timetable.js), or the board up close. The links still lead to their full pages when opened in a new tab.
export const opens = (show, item) => (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  show(item);
};

// Planks like the shop's signs, as a tile that repeats: [color, where the board ends, its grain]
const planks = [
  ['#d3a06a', 420, 'M0 24 Q90 16 190 25 T400 22 M30 50 Q150 60 260 49 T405 53 M0 74 Q70 68 150 75 M440 30 Q540 22 700 31 M450 62 Q560 70 640 60'],
  ['#cc965e', 150, 'M0 30 Q60 38 135 29 M10 62 Q70 56 138 64 M170 22 Q300 32 420 21 T700 26 M175 52 Q240 40 300 50 Q330 58 300 64 Q240 70 175 60 M340 56 Q500 66 700 54'],
  ['#d8a670', 560, 'M0 26 Q140 34 280 24 T545 29 M20 58 Q160 48 300 60 T548 54 M575 34 Q630 28 700 36 M572 66 Q640 72 700 64'],
  ['#cf9a63', 290, 'M0 34 Q100 24 270 35 M0 66 Q120 74 275 63 M310 28 Q430 38 560 26 T700 32 M315 60 Q400 48 470 58 Q500 66 470 72 M520 64 Q620 56 700 66'],
];
const wood = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="700" height="368" fill="none" stroke-linecap="round">${planks.map(([color, end, grain], i) => `<g transform="translate(0 ${i * 92})"><path d="M0 0H700V92H0Z" fill="${color}"/><path d="${grain}" stroke="#b67d48" stroke-width="2"/><path d="M0 1.500H700M${end} 0V92" stroke="#7d4e28" stroke-width="3"/><path d="M${end - 14} 20v.01M${end - 14} 74v.01M${end + 14} 20v.01M${end + 14} 74v.01" stroke="#7d4e28" stroke-width="6"/></g>`).join('')}</svg>`)}")`;

// The details of an app beside four pictures of it
function App({ id, lettering }) {
  const { name, desc, platforms, tech, year, link, backgroundColor } = apps.find((app) => app.string === id);
  return (
    <div className="card" style={{ backgroundImage: wood }}>
      <div className="card-inside">
        <div className="details">
          <img src={`/images/home/icon-${id}.png`} alt="" />
          <h2 style={lettering}>{name}</h2>
          <p className="desc">{desc}</p>
          <p className="small">{platforms.join(', ')} · {year}<br />Made with {tech.join(', ')}</p>
          <div className="card-links">
            <Link href={`/${id}`} className="popup-button">Learn more</Link>
            <a href={link} target="_blank" rel="noopener noreferrer" className="popup-button quiet">App Store</a>
          </div>
        </div>
        <div className="shots">
          {[1, 2, 3, 4].map((n) => (
            <img key={n} src={`/images/apps/${id}-${n}.webp`} alt={`${name}, screenshot ${n}`} width="1000" height="750" style={{ backgroundColor: `#${backgroundColor}` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// The front page of a stapled packet, always the same size: the picture takes whatever room the words leave
function Paper({ id }) {
  const { title, authors, tags, date, abstract, pdf, publication, video } = research.find((paper) => paper.id === id);
  const links = [['Read the paper', pdf], ['Publication', publication], ['Watch the video', video]].filter(([, href]) => href);
  return (
    <div className="packet">
      <div className="sheet">
        <svg className="staple" viewBox="0 0 40 16" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 11 V5 H35 V11" stroke="#352a45" strokeWidth="8" />
          <path d="M5 11 V5 H35 V11" stroke="#c9cfda" strokeWidth="3.500" />
        </svg>
        <div className="print">
          <p className="small">{tags.join(', ')} · {date.slice(0, 4)}</p>
          <h2>{title}</h2>
          <p className="authors">{authors.join(', ')}</p>
          <div className="figure"><img src={`/images/home/research-${id}.jpg`} alt={`Figure from ${title}`} /></div>
          <h3>Abstract</h3>
          <p className="abstract">{abstract}</p>
        </div>
        <div className="packet-links">
          {links.map(([label, href], i) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={`popup-button ${i ? 'quiet' : ''}`}>{label}</a>)}
        </div>
      </div>
    </div>
  );
}

// The notice board, up close: in a pop-up, or on a phone built into the end of the page (AboutGround). The small one in the town (board.js) is a copy of it, so change them together.
function About({ lettering }) {
  return (
    <div className="notices">
      <header>
        <svg viewBox="0 0 170 40" preserveAspectRatio="none" strokeLinejoin="round" stroke="#3b2416" aria-hidden="true">
          <path d="M85 8 L164 39 H6Z" fill="#99602f" strokeWidth="4" vectorEffect="non-scaling-stroke" />
          <path d="M85 1 L169 33 L167 39 L85 9 L3 39 L1 33Z" fill="#cf9354" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
        <h2 className="lettered" style={lettering}>ABOUT</h2>
      </header>
      <div className="cork">
        <div className="photos">
          <figure className="pinned snapshot">
            <img src="/images/home/profile.jpg" alt="Joe Rupertus" />
          </figure>
          <figure className="pinned snapshot postcard">
            <img src="/images/home/photo-goldengate.jpg" alt="The Golden Gate Bridge from the beach in San Francisco" />
          </figure>
        </div>
        <div className="pinned note">
          {about.note.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <a href="https://era.world" target="_blank" rel="noopener noreferrer" aria-label="era" className="sticker era"><svg viewBox="0 0 172 64" aria-hidden="true"><Era /></svg></a>
          <a href="https://www.princeton.edu" target="_blank" rel="noopener noreferrer" aria-label="Princeton, class of 2026" className="sticker"><svg viewBox="0 0 145 116" aria-hidden="true"><Princeton lettering={lettering} /></svg></a>
        </div>
      </div>
    </div>
  );
}

export const AboutGround = ({ lettering }) => (
  <section className="about-ground font-literata md:hidden"><About lettering={lettering} /></section>
);

export default function Popup({ item, onClose, lettering }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (item && !dialog.current.open) dialog.current.showModal();
  }, [item]);
  const close = () => dialog.current.close();
  return (
    // clicking around it closes it, and so does Escape
    <dialog ref={dialog} aria-label={item?.name} className={`popup font-literata ${item?.kind || ''}`} onClose={onClose} onClick={(e) => { if (e.target === dialog.current) close(); }}>
      {item && (
        <>
          <button type="button" className="popup-close" aria-label="Close" onClick={close}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19" /></svg>
          </button>
          {item.kind === 'app' && <App id={item.id} lettering={lettering} />}
          {item.kind === 'paper' && <Paper id={item.id} />}
          {item.kind === 'departure-board' && <Timetable lettering={lettering} />}
          {item.kind === 'about' && <About lettering={lettering} />}
        </>
      )}
      <style jsx global>{`
        .popup { --ink: #3b2416; --room: calc(100vh - 48px); --room: calc(100svh - 48px); margin: auto; padding: 0; border: 0; background: none; overflow: visible; width: min(var(--wide), 100vw - 40px); max-width: none; max-height: none; color: var(--ink); user-select: text; }
        .popup.app { --wide: 1120px; --wide: min(1120px, 150vh); }
        .popup.paper { --wide: 640px; --ink: #352a45; }
        .popup.about { --wide: 800px; }
        .popup.departure-board { --wide: 820px; }
        .popup::backdrop { background: rgba(24, 24, 48, 0.55); }
        .popup[open] { animation: popup 0.25s ease-out; }
        @keyframes popup { from { transform: translateY(14px) scale(0.94); opacity: 0; } }
        .popup-close { position: absolute; z-index: 3; right: -12px; top: -14px; width: 40px; height: 40px; padding: 8px; border: 3px solid var(--ink); border-radius: 50%; background: #ffd25e; color: var(--ink); }
        .popup-button { display: inline-block; padding: 10px 22px; border: 3px solid var(--ink); border-radius: 10px; background: #ffd25e; color: var(--ink); font-size: 17px; font-weight: 700; line-height: 1.3; white-space: nowrap; }
        .popup-button.quiet { background: #fff4da; }
        .popup-close:hover, .popup-button:hover { background: #ffe08c; }
        .popup a:focus-visible, .popup button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
        .popup .small { font-size: 14px; opacity: 0.8; }
        .lettered { line-height: 1.15; color: #fff3cf; -webkit-text-stroke: 6px var(--ink); paint-order: stroke fill; }

        .card { display: flex; max-height: var(--room); padding: 16px; border: 4px solid var(--ink); border-radius: 14px; background: #d3a06a; }
        .card-inside { flex: 1; min-width: 0; overflow: auto; overscroll-behavior: contain; border: 4px solid var(--ink); border-radius: 6px; background: #fdedc6; }
        .details { padding: 28px 24px 4px; }
        .details img { width: 72px; height: 72px; border: 3px solid var(--ink); border-radius: 18px; }
        .details h2 { margin-top: 14px; font-size: 27px; line-height: 1.15; }
        .details .desc { margin: 12px 0; font-size: 17px; line-height: 1.45; text-wrap: pretty; }
        .details .small { line-height: 1.5; opacity: 1; }
        .card-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
        .shots { display: grid; gap: 18px; padding: 24px; }
        .shots img { display: block; width: 100%; height: auto; border: 3px solid var(--ink); border-radius: 10px; }

        .packet { position: relative; height: min(870px, var(--room)); }
        .packet::before, .packet::after { content: ''; position: absolute; z-index: -1; inset: 0; border: 4px solid var(--ink); border-radius: 4px; background: #efe3c2; transform-origin: 30px 30px; transform: rotate(1.1deg); }
        .packet::before { background: #e2d3aa; transform: rotate(2deg); }
        .sheet { position: relative; display: flex; flex-direction: column; height: 100%; border: 4px solid var(--ink); border-radius: 4px; background: #fffaf0; }
        .staple { position: absolute; z-index: 1; left: 12px; top: 18px; width: 38px; overflow: visible; transform: rotate(-38deg); }
        .print { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 34px 44px 18px; overflow: auto; overscroll-behavior: contain; text-align: center; }
        .print > * { flex: none; }
        .print h2 { margin-top: 6px; font-size: 23px; font-weight: 700; line-height: 1.28; text-wrap: balance; }
        .print .authors { margin-top: 8px; font-size: 15px; line-height: 1.45; text-wrap: balance; }
        .print .figure { flex: 1 0 150px; min-height: 0; display: grid; place-items: center; grid-template: minmax(0, 1fr) / minmax(0, 1fr); margin: 16px 0; }
        .figure img { width: auto; height: auto; max-width: 100%; max-height: 100%; border: 3px solid var(--ink); }
        .print h3 { font-size: 17px; font-weight: 700; }
        .abstract { margin-top: 4px; text-align: left; font-size: 15px; line-height: 1.52; }
        .packet-links { flex: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; padding: 14px 20px 20px; border-top: 2px solid #e2d3aa; }

        .notices { display: flex; flex-direction: column; max-height: var(--room); }
        .notices header { position: relative; flex: none; height: 92px; margin: 0 -10px -4px; }
        .notices header svg { width: 100%; height: 100%; overflow: visible; }
        .notices h2 { position: absolute; inset: auto 0 5px; text-align: center; font-size: 36px; letter-spacing: 0.06em; }
        .about .popup-close { top: 40px; }
        .cork { min-height: 0; display: grid; justify-items: center; gap: 28px; padding: 32px 22px 86px; overflow: auto; overscroll-behavior: contain; border: 14px solid #b5783f; border-radius: 6px; outline: 4px solid var(--ink); outline-offset: -4px; box-shadow: inset 0 0 0 3px var(--ink); background: radial-gradient(circle at 30% 40%, #c99a60 1.4px, transparent 2px) 0 0 / 19px 23px, radial-gradient(circle at 70% 60%, #e9c793 1.4px, transparent 2px) 0 0 / 29px 17px, #dcb27c; }
        .pinned { position: relative; border: 3px solid var(--ink); background: #fffaf0; }
        .pinned::before { content: ''; position: absolute; z-index: 1; left: 50%; top: -10px; width: 18px; height: 18px; margin-left: -9px; border: 3px solid var(--ink); border-radius: 50%; background: #e8574a; }
        .photos { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 14px; width: 100%; }
        .snapshot { padding: 10px; background: #fff; transform: rotate(-2.5deg); }
        .snapshot::before { background: #4d8fd1; }
        .postcard { transform: rotate(2deg); }
        .postcard::before { background: #ffd25e; }
        .snapshot img { width: 100%; aspect-ratio: 1; object-fit: cover; }
        .note { padding: 24px 22px; font-size: 16.5px; line-height: 1.55; transform: rotate(0.6deg); }
        .sticker { position: absolute; right: 16px; bottom: -76px; width: 145px; transition: transform 0.2s ease-out; }
        .sticker:hover, .sticker:focus-visible { transform: scale(1.06) rotate(-2deg); }
        .sticker svg { display: block; width: 100%; overflow: visible; }
        .sticker.era { right: auto; left: 60px; bottom: -58px; width: 172px; }
        .note p + p { margin-top: 14px; }
        @media (min-width: 768px) {
          .card-inside { display: grid; grid-template-columns: minmax(230px, 0.42fr) 1fr; }
          .details { display: flex; flex-direction: column; align-items: flex-start; padding: 30px 6px 30px 32px; }
          .card-links { margin-top: auto; padding-top: 20px; }
          .shots { grid-template-columns: 1fr 1fr; align-content: start; gap: 18px; padding: 30px; }
          .cork { grid-template-columns: 230px 1fr; align-items: center; gap: 34px; padding: 38px 34px 60px; }
          .photos { grid-template-columns: 1fr; gap: 26px; }
        }
        @media (max-width: 767px) {
          .card-links { flex-wrap: nowrap; }
          .details { padding: 24px 20px 0; }
          .shots { padding: 20px; }
          .card-links .popup-button { flex: 1; padding: 10px 4px; text-align: center; font-size: 16px; }
          .card { padding: 11px; }
          .sticker { right: 2px; bottom: -70px; width: 122px; }
          .sticker.era { left: 2px; bottom: -52px; width: 118px; }
          .notices h2 { font-size: 27px; bottom: 9px; }
          /* the town stops at a wooden beam, and the board carries on from there to the bottom of the page */
          .about-ground { --ink: #3b2416; position: relative; z-index: 1; color: var(--ink); user-select: text; filter: var(--dim-less, none); }
          .about-ground .notices { max-height: none; }
          .about-ground header { display: grid; place-items: center; height: 74px; margin: 0; border: solid var(--ink); border-width: 4px 0; background: linear-gradient(#cf9354 11px, var(--ink) 11px 14px, #99602f 14px); }
          .about-ground header svg { display: none; }
          .about-ground h2 { position: static; margin-top: 13px; font-size: 30px; }
          .about-ground .cork { overflow: visible; gap: 32px; padding: 36px 20px 104px; border: 0; border-radius: 0; outline: 0; box-shadow: none; }
          .about-ground .sticker.era { left: 8px; }
          .about-ground .sticker { right: 8px; }
          .print { padding: 50px 22px 16px; }
          .print h2 { font-size: 20px; }
          .print .figure { flex: none; display: block; }
          .figure img { width: 100%; }
          .packet-links { gap: 8px; padding: 12px 8px 14px; }
          .packet-links .popup-button { padding: 9px 12px; font-size: 15px; }
        }
        @media (prefers-reduced-motion: reduce) { .popup[open] { animation: none; } }
      `}</style>
    </dialog>
  );
}
