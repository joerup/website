import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CloudWord } from './cloud-name';
import Sky, { useLight } from './day';
import { chunky, soft } from './fonts';
import { Woods } from './grove';
import Mountains from './mountains';
import NorthernLights from './northern-lights';
import { upcoming } from './objects';
import { groundStyle, SeasonProvider } from './seasons';
import SkyLife, { FarSky } from './sky-life';
import { Cars, Track } from './train';
import whistle from './whistle';

// The page for addresses that don't exist: out past the town, where the railroad runs out. It has the town's own sky and light.
const ink = '#3b2416';

// Measured in the scene's own units, 1200 x 420. The middle 590 are what shows on a phone.
const between = (from, to, step, y, size) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => [from + i * step + ((i * 5) % 3) * 9, y + (i % 2) * 2, size + ((i * 3) % 4) * 0.03]);
const trees = [between(-1800, 3000, 74, 186, 0.56), between(-1770, 3000, 82, 202, 0.6)];

const Layer = ({ className = '', children }) => (
  <svg viewBox="0 0 1200 420" className={`absolute inset-0 w-full overflow-visible ${className}`} strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="4" aria-hidden="true">{children}</svg>
);

export default function Lost({ holiday: guess }) {
  const page = useRef(null);
  const whistled = useRef(0);
  // the same season as the town's, going by the next holiday
  const [holiday, setHoliday] = useState(guess);
  useEffect(() => setHoliday(upcoming(new Date())[0].name), []);
  useLight(page, holiday);
  const press = () => {
    if (Date.now() - whistled.current < 1500) return;
    whistled.current = Date.now();
    whistle();
  };
  return (
    <SeasonProvider holiday={holiday}>
    <main ref={page} data-season={holiday} className={`town lost ${soft.className}`} style={groundStyle(holiday)}>
      <Sky />
      <NorthernLights />
      <FarSky />
      <SkyLife />
      <div className="lost-scene">
        <Mountains />
        <div className="lost-grass" />
        <div className="absolute inset-0"><Woods id="lost-tree" size="1200 420" rows={trees} className="block" /></div>
        <Layer className="dims">
          {/* the sign */}
          <ellipse className="shadow-day" cx="392" cy="300" rx="62" ry="7" fill="var(--shadow)" opacity="0.3" stroke="none" />
          <path d="M344 220 H356 V300 H344Z M424 220 H436 V300 H424Z" fill="#8a5429" />
          <path d="M314 172 Q390 166 466 173 Q462 206 467 240 Q390 246 313 239 Q318 206 314 172Z" fill="#a4683a" />
          <path d="M324 183 Q400 177 455 184 M325 230 Q380 235 456 229" fill="none" stroke="#845027" strokeWidth="2.500" />
          <text textAnchor="middle" fontSize="25" letterSpacing="1.500" fill="#fff3cf" strokeWidth="5.500" paintOrder="stroke" style={chunky}><tspan x="390" y="203">END OF</tspan><tspan x="390" y="230">THE LINE</tspan></text>
          <g transform="translate(540 172) scale(1.2)">
            <Track from={-46} to={3400} />
            {/* what stops a train at the end of a track */}
            <path d="M-52 141 L-20 92 V141" fill="none" strokeWidth="13" /><path d="M-52 141 L-20 92 V141" fill="none" stroke="#8b8fa3" strokeWidth="6" />
            <path d="M-25 82 H-11 V112 H-25Z" fill="#fff4da" /><path d="M-25 92 H-11 V102 H-25Z" fill="#d8433f" />
          </g>
        </Layer>
        <button type="button" className="lost-train" aria-label="Steam train" onClick={press}>
          <svg viewBox="0 0 520 156" className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="4" aria-hidden="true"><Cars lettering={chunky} /></svg>
        </button>
      </div>
      <div className="lost-words">
        <h1><CloudWord className="lost-number">404</CloudWord></h1>
        <p className="lost-title">You’ve reached the end of the line.</p>
        <p>There’s no page at this address.</p>
        <Link href="/" className="lost-button">Back to town</Link>
      </div>
      <style jsx global>{`
        .lost { --width: max(760px, min(100vw, 140vh)); --start: 60vh; --cluster: 40vh; --sky-height: 100%; position: relative; height: 100vh; height: 100svh; min-height: 540px; overflow: hidden; user-select: none; }
        .lost-scene { position: absolute; left: 50%; bottom: 0; width: var(--width); height: calc(var(--width) * 0.35); margin-left: calc(var(--width) / -2); }
        .lost-grass { position: absolute; left: -200vw; right: -200vw; top: 39%; bottom: 0; background: linear-gradient(var(--grass-far, var(--ground-far)), var(--grass-near, var(--ground-near))); }
        .lost .mountains { position: absolute; left: 50%; bottom: 60%; width: calc(var(--width) * 5); max-width: none; height: calc(var(--width) * 0.25); transform: translateX(-50%); overflow: visible; }
        .lost-train { position: absolute; left: 45%; top: 40.950%; width: 52%; }
        .lost-words { position: absolute; inset: 0 0 calc(var(--width) * 0.265); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px 24px 0; text-align: center; color: rgba(255, 255, 255, 0.95); font-size: 17px; font-weight: 600; line-height: 1.35; letter-spacing: 0.02em; font-variation-settings: 'SOFT' 100, 'WONK' 1; }
        .lost-number { width: min(46vmin, 300px); overflow: visible; }
        .lost-title { margin: 18px 0 2px; font-size: 23px; text-wrap: balance; }
        .lost-button { margin-top: 18px; padding: 9px 22px; border: 3px solid ${ink}; border-radius: 10px; background: #ffd25e; color: ${ink}; font-weight: 700; }
        .lost-button:hover { background: #ffe08c; }
        .lost-button:focus-visible, .lost-train:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
        .lost > .northern-lights, .lost .among-stars { --low: 1; }
        .night .lost-words { color: rgba(205, 212, 240, 0.95); }
        /* the rest is the same as in the town (town.js and clock.js) */
        .night .puffs { fill: #aeb7da; opacity: 0.92; }
        .dims { filter: var(--dim, none); }
        .shadow-day { fill-opacity: calc(1 - var(--dark, 0)); }
        .hill { fill: var(--hill, #93b7da); }
        .snow { fill: var(--snow, #e6f1f8); }
        .glow { opacity: 0; transition: opacity 0.6s; }
        .night .glow { opacity: 1; }
        .rod { transform: translateX(9px); }
        .smoke { transform-box: fill-box; transform-origin: center; opacity: 0; animation: smoke 6s linear infinite; }
        @keyframes smoke { 0% { transform: translate(0, 10px) scale(0.5); opacity: 0; } 15% { opacity: 0.85; } 100% { transform: translate(36px, -110px) scale(1.9); opacity: 0; } }
        @media (prefers-reduced-motion: no-preference) {
          .puffs { transform-box: fill-box; transform-origin: 50% 60%; animation: puff 0.8s cubic-bezier(0.3, 1.3, 0.5, 1) backwards; }
          @keyframes puff { from { opacity: 0; transform: scale(0.55); } }
        }
        @media (prefers-reduced-motion: reduce) { .smoke { animation: none; } }
      `}</style>
    </main>
    </SeasonProvider>
  );
}
