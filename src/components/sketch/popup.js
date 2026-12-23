import { useEffect, useRef } from 'react';
import about from '../../../data/about.json';
import apps from '../../../data/apps.json';
import research from '../../../data/research.json';

// What opens when an app, a paper or the notice board is clicked: a wooden sign from the shop, the page itself from the
// library, or the board up close. The links still lead to their full pages when opened in a new tab.
export const opens = (show, item) => (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  show(item);
};

const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="popup-button">{children}</a>;

function App({ id, lettering }) {
  const { name, desc, platforms, year, link } = apps.find((app) => app.string === id);
  return (
    <div className="popup-page wooden">
      <header>
        <img src={`/images/home/icon-${id}.png`} alt="" />
        <h2 style={lettering}>{name}</h2>
      </header>
      <div className="label">
        <p className="desc">{desc}</p>
        <p className="small">{platforms.join(', ')} · {year}</p>
      </div>
      <Out href={link}>View on the App Store</Out>
    </div>
  );
}

function Paper({ id }) {
  const { title, authors, tags, date, abstract, pdf, publication, video } = research.find((paper) => paper.id === id);
  return (
    <div className="popup-page paper">
      <img src={`/images/home/research-${id}.jpg`} alt={`Figure from ${title}`} />
      <div className="words">
        <h2>{title}</h2>
        <p>{authors.join(', ')}</p>
        <p className="small">{tags.join(', ')} · {date.slice(0, 4)}</p>
        <p className="abstract">{abstract}</p>
        <div className="buttons">
          <Out href={pdf}>Read the paper</Out>
          {publication && <Out href={publication}>Publication</Out>}
          {video && <Out href={video}>Watch the video</Out>}
        </div>
      </div>
    </div>
  );
}

function About({ lettering }) {
  return (
    <div className="popup-page wooden">
      <header>
        <img src="/images/home/profile.jpg" alt="Joe Rupertus" />
        <h2 style={lettering}>ABOUT ME</h2>
      </header>
      <div className="label">
        {about.note.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </div>
  );
}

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
          {item.kind === 'about' && <About lettering={lettering} />}
        </>
      )}
      <style jsx global>{`
        .popup { --ink: #3b2416; margin: auto; padding: 0; border: 0; background: none; overflow: visible; width: min(var(--wide), 100vw - 40px); max-width: none; max-height: none; color: var(--ink); user-select: text; }
        .popup.app { --wide: 440px; }
        .popup.paper { --wide: 620px; --ink: #352a45; }
        .popup.about { --wide: 580px; }
        .about header img { width: 112px; height: 112px; border-radius: 50%; object-fit: cover; }
        .about .wooden .label { margin-bottom: 0; padding: 20px 24px 22px; text-align: left; font-size: 17px; line-height: 1.55; }
        .about .label p + p { margin-top: 14px; }
        .popup::backdrop { background: rgba(24, 24, 48, 0.55); }
        .popup[open] { animation: popup 0.25s ease-out; }
        @keyframes popup { from { transform: translateY(14px) scale(0.94); opacity: 0; } }
        .popup-page { max-height: calc(100vh - 56px); max-height: calc(100svh - 56px); overflow: auto; overscroll-behavior: contain; border: 4px solid var(--ink); }
        .popup-close { position: absolute; z-index: 1; right: -12px; top: -14px; width: 40px; height: 40px; padding: 8px; border: 3px solid var(--ink); border-radius: 50%; background: #ffd25e; color: var(--ink); }
        .popup-close:hover, .popup-button:hover { background: #ffe08c; }
        .popup-button { display: inline-block; padding: 9px 18px; border: 3px solid var(--ink); border-radius: 10px; background: #ffd25e; color: var(--ink); font-size: 16px; font-weight: 700; line-height: 1.3; }
        .popup .small { font-size: 14px; opacity: 0.8; }
        .popup-close:focus-visible, .popup-button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
        .wooden { padding: 26px 24px 28px; border-radius: 12px; text-align: center; background: repeating-linear-gradient(#c68a50 0 62px, #99602f 62px 65px, #bd8049 65px 127px, #99602f 127px 130px); }
        .wooden header { display: flex; align-items: center; justify-content: center; gap: 14px; }
        .wooden header img { width: 64px; height: 64px; border: 3px solid var(--ink); border-radius: 15px; }
        .wooden h2 { font-size: 25px; line-height: 1.15; color: #fff3cf; -webkit-text-stroke: 5px var(--ink); paint-order: stroke fill; }
        .wooden .label { margin: 20px 0 22px; padding: 16px 18px; border: 3px solid var(--ink); background: #fffaf0; line-height: 1.45; }
        .wooden .desc { font-size: 18px; }
        .wooden .small { margin-top: 8px; }
        .popup-page.paper { background: #fff8e3; line-height: 1.5; }
        .popup-page.paper > img { width: 100%; max-height: 34vh; object-fit: contain; background: #fff; border-bottom: 4px solid var(--ink); }
        .words { padding: 22px 26px 28px; font-size: 15px; }
        .words h2 { margin-bottom: 8px; font-size: 22px; font-weight: 700; line-height: 1.25; }
        .words .abstract { margin-top: 16px; padding-top: 16px; border-top: 2.5px solid #dccba3; }
        .words .buttons { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px; }
        @media (prefers-reduced-motion: reduce) { .popup[open] { animation: none; } }
      `}</style>
    </dialog>
  );
}
