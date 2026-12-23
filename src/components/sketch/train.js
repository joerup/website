import { useEffect, useRef } from 'react';
import Bunting from './bunting';
import Cargo from './cargo';
import Flag from './flag';
import SoftLight from './glow';
import Platform, { Departures, StationSigns } from './platform';
import { Pumpkin, smile } from './pumpkins';
import { festive } from './christmas-tree';
import { useSeason } from './seasons';
import { SignalLamps, SignalLight, SignalPost } from './signal';
import SnowCap from './snow-cap';
import StringLights from './string-lights';
import whistle from './whistle';

// A steam train on the line that runs along the front of the town. It keeps to a timetable: every ten minutes on the town's own
// clock it pulls in just after :09, :19, :29... and leaves at :10, :20, :30 on the dot. Press it and it whistles.
// The station beside it opens up its departure board: where I've worked (timetable.js).
const ink = '#3b2416';
const every = 10; // minutes
const due = 9; // minutes into each ten
const arrives = 10; // seconds after it's due
const departs = 60;
const stop = departs - arrives;
const speed = 120; // a second, in the drawing's own units. The engine and its coal are 300 long, and the whole train 510
const run = 160; // how far it takes to get up to speed, or to slow down

// The track, seen from slightly above like the path: the far rail, the near one, and the ties across them, which are thick
// dashed lines. In the town it's centered on the town, not on the train, and runs past both edges of even a very wide window.
export const Track = ({ from, to }) => {
  const rails = `M${from} 124 H${to} M${from} 141 H${to}`;
  return (
    <>
      <g fill="none" strokeLinecap="butt">
        <path d={`M${from - 1.1} 133.750 H${to}`} strokeWidth="33.700" strokeDasharray="12.200 14.800" />
        <path d={`M${from + 1.1} 132.500 H${to}`} stroke="#9a6233" strokeWidth="26.800" strokeDasharray="7.800 19.200" />
      </g>
      <path d={rails} fill="none" strokeWidth="6.500" />
      <path d={rails} fill="none" stroke="#b9bfcc" strokeWidth="2.500" />
    </>
  );
};

const Wheel = ({ x, r, color }) => (
  <g transform={`translate(${x} ${140 - r})`}>
    <g className="wheel" data-r={r}>
      <circle r={r - 2} fill={color} strokeWidth="4" />
      <path d={[0, 45, 90, 135].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180) * (r - 4), Math.sin((a * Math.PI) / 180) * (r - 4)]; return `M${-c.toFixed(2)} ${-s.toFixed(2)} L${c.toFixed(2)} ${s.toFixed(2)}`; }).join(' ')} strokeWidth="2.500" />
      <circle r={r * 0.24} fill="#ffd25e" strokeWidth="2.500" />
    </g>
  </g>
);

// its colors, and the ones for the Fourth of July and Halloween
const usual = { car: '#c43f3a', ends: '#8f2b2c', roof: '#4a4458', boiler: '#3f7cba', shine: '#7fb0e0', bands: '#ffd25e', cab: '#35689e', top: '#c43f3a', tender: '#3f7cba', name: '#ffe9a8', trim: '#ffd25e', panel: '#ffd25e', frame: '#c43f3a', wheel: '#d8433f' };
const patriotic = { car: '#ffffff', ends: '#d8433f', roof: '#35589e', boiler: '#35589e', shine: '#7f9fe0', bands: '#ffffff', cab: '#d8433f', top: '#35589e', tender: '#ffffff', name: '#35589e', trim: '#d8433f', panel: '#ffffff', frame: '#c43f3a', wheel: '#d8433f' };
const spooky = { car: '#5d4a91', ends: '#3a2d5e', roof: '#2e283b', boiler: '#3d3650', shine: '#6d6488', bands: '#f08a35', cab: '#5d4a91', top: '#2e283b', tender: '#3d3650', name: '#ffa552', trim: '#f08a35', panel: '#f08a35', frame: '#e07a2a', wheel: '#e07a2a' };

// Everything's drawn in layers, since Safari only dims whole drawings at night, not parts of one
const Layer = ({ wide = 300, over = false, className = '', children }) => (
  <svg viewBox={`0 0 ${wide} 156`} className={`block w-full overflow-visible ${over ? 'absolute inset-0' : ''} ${className}`} strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="4" aria-hidden="true">{children}</svg>
);

// the engine, its coal and the passenger car, decorated for Christmas, the Fourth of July and Halloween
export const Cars = ({ lettering, wide = 300 }) => {
  const { festive: dressed, flag, bunting, cargo, haunted } = useSeason();
  const american = flag === 'american';
  const paint = american ? patriotic : haunted ? spooky : usual;
  const window = haunted ? 'eerie' : undefined; // green after dark
  return (
    <>
      <Layer wide={wide}>
      <ellipse className="shadow-day" cx="152" cy="137" rx="146" ry="10" fill="#2f2430" opacity="0.28" stroke="none" />
      <ellipse className="shadow-day" cx="407" cy="137" rx="106" ry="10" fill="#2f2430" opacity="0.28" stroke="none" />
      </Layer>
      <Layer wide={wide} over className="dims">
        {[0, 1, 2, 3].map((i) => <circle key={i} className="smoke" cx="55" cy="6" r="10" fill="#fff" stroke="none" style={{ animationDelay: `${i * -1.5}s` }} />)}
        {/* the passenger car */}
        <path d="M294 113 H314" strokeWidth="6" />
        <path d="M310 42 H504 V110 H310Z" fill={paint.car} />
        <path d="M336 84 H478 V101 H336Z" fill="none" stroke={paint.trim} strokeWidth="2" />
        <path d="M315 50 H333 V108 H315Z M481 50 H499 V108 H481Z" fill={paint.ends} strokeWidth="3" />
        <path d="M328 82 V88 M486 82 V88" stroke="#ffd25e" strokeWidth="2.500" />
        <path d="M330 24 Q332 15 342 15 H472 Q482 15 484 24Z" fill="#6a6379" />
        <path d="M300 42 V36 Q304 23 322 23 H492 Q510 23 514 36 V42Z" fill={paint.roof} />
        <path d="M304 107 H510 V117 H304Z" fill="#4a4458" />
        <path d="M322 117 H374 V124 H322Z M440 117 H492 V124 H440Z" fill="#4a4458" strokeWidth="3" />
        <Wheel x={334} r={13} color={paint.wheel} /><Wheel x={362} r={13} color={paint.wheel} /><Wheel x={452} r={13} color={paint.wheel} /><Wheel x={480} r={13} color={paint.wheel} />
        {/* the tender, full of coal or the holiday's cargo */}
        <path d="M218 113 H236" strokeWidth="6" />
        <Cargo of={cargo} />
        <path d="M234 74 H294 V112 H234Z" fill={paint.tender} />
        <path d="M241 82 H287 V105 H241Z" fill="none" stroke={paint.trim} strokeWidth="2" />
        <text x="264" y="100" textAnchor="middle" fontSize="17" letterSpacing="1" fill={paint.name} stroke="none" style={lettering}>JR</text>
        <path d="M230 110 H298 V119 H230Z" fill={paint.frame} />
        {/* the boiler, with its chimney and dome */}
        <path d="M48 58 L44 24 H66 L62 58Z M37 12 H73 V24 H37Z" fill="#4a4458" />
        <path d="M94 60 V48 Q94 35 107 35 Q120 35 120 48 V60Z" fill="#ffd25e" />
        <path d="M136 60 V46 M131 46 H141" />
        <path d="M52 58 H162 V106 H52Z" fill={paint.boiler} />
        <path d="M64 68 H154" stroke={paint.shine} strokeWidth="5" />
        <path d="M80 58 H87 V106 H80Z M126 58 H133 V106 H126Z" fill={paint.bands} strokeWidth="3" />
        <path d="M32 56 H60 V106 H32 Q26 81 32 56Z" fill="#4a4458" />
        {/* the cab */}
        <path d="M156 34 H218 V108 H156Z" fill={paint.cab} />
        <path d="M147 34 V26 Q186 12 227 26 V34Z" fill={paint.top} />
        <path d="M163 78 H211 V101 H163Z" fill="none" stroke={paint.panel} strokeWidth="2" />
        {/* the frame, and the grille that clears the way */}
        <path d="M30 104 H222 V114 H30Z" fill={paint.frame} />
        <path d="M34 114 L4 138 H42 V114Z" fill={paint.frame} />
        <path d="M35 116 L15 137 M38 118 L28 137" strokeWidth="3" />
        {/* in winter, snow on the roofs and the coal */}
        <SnowCap on={[[303, 37], [312, 26], [340, 16], [474, 16], [502, 26], [511, 37]]} deep={8} line={3.5} ink={ink} />
        <SnowCap on={[[149, 27], [187, 18], [225, 27]]} deep={7} line={3.5} ink={ink} />
        <SnowCap on={[[241, 68], [264, 60], [287, 68]]} deep={6} line={3} ink={ink} />
        <Wheel x={57} r={13} color={paint.wheel} /><Wheel x={85} r={13} color={paint.wheel} /><Wheel x={123} r={21} color={paint.wheel} /><Wheel x={173} r={21} color={paint.wheel} /><Wheel x={250} r={13} color={paint.wheel} /><Wheel x={280} r={13} color={paint.wheel} />
        <g transform="translate(123 119)"><g className="rod" data-r={21}>
          <path d="M0 0 H50" strokeWidth="9" /><path d="M0 0 H50" stroke="#c9cfda" strokeWidth="4" />
        </g></g>
        {/* a cobweb, and a pumpkin riding on the front */}
        {haunted && (
          <g>
            <g fill="none" stroke="#fff" strokeWidth="1.300"><path d="M479 81 L445 83 M479 81 L451 96 M479 81 L464 105 M479 81 V107" /><path d="M468 81.500 Q469 85 470 86 Q472 89 474 89 Q477 90 479 90 M458 82.200 Q459 88 462 90.500 Q466 94 470.500 95 Q475 97 479 98 M449 82.800 Q451 90 455 94 Q460 100 466 102.500 Q473 104 479 105.500" /></g>
            <g transform="translate(35 101) scale(0.52)" strokeWidth="6"><Pumpkin carved /></g>
          </g>
        )}
      {american && (
        <g>
          {[356, 390, 424, 458].map((x) => <Bunting key={x} at={[x, 80]} size={0.36} ink={ink} colors={bunting[0]} />)}
          <path d="M44 68 L47.500 76.500 L56.500 77 L49.500 82.800 L52 91.500 L44 86.500 L36 91.500 L38.500 82.800 L31.500 77 L40.500 76.500Z" fill="#fff" strokeWidth="2.500" />
          {/* streaming out behind */}
          <g transform="translate(494 20) scale(0.72) translate(-200 0)" strokeWidth="5"><Flag /><path d="M200 0 V-39" /></g>
        </g>
      )}
        {dressed && (
          <g>
            <circle cx="34" cy="82" r="12" fill="none" strokeWidth="11.500" /><circle cx="34" cy="82" r="12" fill="none" stroke="#3f9158" strokeWidth="6.500" />
            <g fill="#ff5d55" stroke="none"><circle cx="24" cy="76" r="2" /><circle cx="43" cy="75" r="2" /><circle cx="45" cy="87" r="2" /><circle cx="23" cy="87" r="2" /></g>
            <path d="M34 93 L25 88 V99Z M34 93 L43 88 V99Z" fill="#e8413c" strokeWidth="2.500" /><circle cx="34" cy="93.500" r="2.600" fill="#e8413c" strokeWidth="2.200" />
          </g>
        )}
      </Layer>
      <Layer wide={wide} over>
      {/* lit at night: the lamp, the driver's window and the passengers' */}
      <path className={window} d="M168 45 H206 V70 H168Z" fill="#ffe39a" />
      <path d="M187 45 V70" strokeWidth="3" />
      <path className={window} d="M343 51 h26 v24 h-26Z M377 51 h26 v24 h-26Z M411 51 h26 v24 h-26Z M445 51 h26 v24 h-26Z M319 55 h10 v18 h-10Z M485 55 h10 v18 h-10Z" fill="#ffe39a" strokeWidth="3.500" />
      {haunted && (
        <>
          {/* a passenger, and the pumpkin's glow */}
          <path d="M381 74 V64 Q381 54 390 54 Q399 54 399 64 V74 L395.500 71 L391.500 74 L388 71 L384.500 74Z" fill="#fff" strokeWidth="2" />
          <path d="M387 62 V64.500 M393 62 V64.500" strokeWidth="2.600" /><path d="M390 67.500 V68" strokeWidth="2.600" />
          <g className="glow" stroke="none"><SoftLight id="front-pumpkin" strength={0.6} color="#ffb84a" /><circle cx="35" cy="91" r="30" fill="url(#front-pumpkin)" /><path transform="translate(35 101) scale(0.52)" d={smile} fill="#ffe07a" /></g>
        </>
      )}
      {dressed && (
        <StringLights id="car-lights" from={[304, 41]} to={[510, 41]} swags={5} colors={festive} />
      )}
      <g className="glow" stroke="none">
        <linearGradient id="headlight" x1="1" x2="0"><stop offset="0" stopColor="#ffe6a3" stopOpacity="0.5" /><stop offset="1" stopColor="#ffe6a3" stopOpacity="0" /></linearGradient>
        <path d="M18 44 L-90 22 V112 L18 58Z" fill="url(#headlight)" />
        <SoftLight id="train-light" strength={0.4} />
        <circle cx="20" cy="51" r="40" fill="url(#train-light)" />
        <SoftLight id="window-light" strength={0.4} color={haunted ? '#8dff4a' : undefined} />
        <circle cx="187" cy="58" r="44" fill="url(#window-light)" />
        <ellipse cx="407" cy="63" rx="125" ry="50" fill="url(#window-light)" />
      </g>
      <path d="M20 42 H36 V60 H20Z" fill="#ffd25e" /><path d="M20 42 Q10 51 20 60Z" fill="#fffbe0" />
      </Layer>
    </>
  );
};

export default function Train({ lettering, show }) {
  const train = useRef(null);
  const whistled = useRef(0);
  const press = () => {
    if (Date.now() - whistled.current < 1500) return;
    whistled.current = Date.now();
    whistle();
  };
  useEffect(() => {
    const root = train.current;
    const engine = root.querySelector('.engine');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let moving = [];
    let width;
    let coming = 0; // seconds from beyond the right edge to the station
    let leaving = 0; // and from there to beyond the left one
    const plan = () => {
      width = window.innerWidth;
      moving.forEach((animation) => animation.cancel());
      const box = root.getBoundingClientRect();
      const unit = box.width / 300;
      const out = Math.max(run, box.left / unit + 550); // until its last car has left the screen
      const back = Math.max(run, (width - box.left) / unit + 110); // from where its headlight can't be seen yet
      const speeding = (2 * run) / speed;
      coming = (back - run) / speed + speeding;
      leaving = speeding + (out - run) / speed;
      const total = coming + stop + leaving;
      // [seconds, where it is, how it moves from here]
      const steps = [
        [0, back, 'linear'],
        [coming - speeding, run, 'cubic-bezier(0.333, 0.667, 0.667, 1)'],
        [coming, 0, 'linear'],
        [coming + stop, 0, 'cubic-bezier(0.333, 0, 0.667, 0.333)'],
        [coming + stop + speeding, -run, 'linear'],
        [total, -out, 'linear'],
      ];
      const go = (element, transform) => {
        const animation = element.animate(
          steps.map(([seconds, x, easing]) => ({ offset: seconds / total, transform: transform(x), easing })),
          { duration: total * 1000, fill: 'both' },
        );
        animation.pause();
        return animation;
      };
      // each wheel turns by exactly as far as the train has gone
      const turn = (element, x) => (x / element.dataset.r) * (180 / Math.PI);
      moving = [
        go(engine, (x) => `translateX(${(x * unit).toFixed(2)}px)`),
        ...[...root.querySelectorAll('.wheel')].map((wheel) => go(wheel, (x) => `rotate(${turn(wheel, x)}deg)`)),
        // around with the wheels, but always level
        ...[...root.querySelectorAll('.rod')].map((rod) => go(rod, (x) => `rotate(${turn(rod, x)}deg) translateX(9px) rotate(${-turn(rod, x)}deg)`)),
      ];
    };
    // The town's clock calls this every second, and with every frame while it's held down (see day.js), with the true time
    // in seconds since midnight. What the clock shows is a multiple of ten minutes from that except while it's flying, so the train still fits it.
    root.keepTime = (seconds) => {
      if (!root.offsetWidth) return;
      if (!still && width !== window.innerWidth) plan();
      const since = (seconds + (every - due) * 60) % (every * 60); // the last time it was due
      const until = every * 60 - since; // the next one
      const waiting = since < departs; // due, or already here
      const minutes = waiting ? 0 : Math.ceil(until / 60);
      const label = waiting ? 'Steam train' : `Steam train, in ${minutes} min`;
      if (root.getAttribute('aria-label') !== label) root.setAttribute('aria-label', label);
      const along = (since > departs + leaving ? -until : since) - arrives + coming; // seconds since it came into view
      const here = along >= 0 && along < coming + stop + leaving;
      engine.style.visibility = here ? 'visible' : 'hidden';
      root.disabled = !here;
      // the signal starts a few seconds ahead of the train, and goes on until it's gone
      root.classList.toggle('warning', along > -3 && along < coming + stop + leaving);
      moving.forEach((animation) => {
        if (!here) { animation.pause(); return; }
        // only put right when it's off, so that it runs smoothly
        if (animation.playState !== 'running' || Math.abs(animation.currentTime - along * 1000) > 250) {
          animation.play();
          animation.startTime = document.timeline.currentTime - along * 1000;
        }
      });
    };
    return () => {
      delete root.keepTime;
      moving.forEach((animation) => animation.cancel());
    };
  }, []);
  return (
    <>
    {/* measured on the train's own drawing, which is in front of it */}
    <button type="button" className="station hidden md:block absolute inset-0" aria-label="Experience" aria-haspopup="dialog" onClick={() => show({ kind: 'departure-board', name: 'Experience' })}>
      <Layer className="dims"><g transform="translate(220 0)"><Platform /></g></Layer>
      <Layer over className="board-lit"><g transform="translate(220 0)"><StationSigns lettering={lettering} /></g></Layer>
      <Layer over>
        <g transform="translate(220 0)"><Departures /></g>
        <path className="station-area" d="M306 -59 H508 V117 H306Z" fill="transparent" stroke="none" />
      </Layer>
    </button>
    <button type="button" ref={train} className="train relative block w-full" aria-label="Steam train" onClick={press}>
      <Layer className="dims">
        <g className="hidden md:inline"><SignalPost x={541} /></g>
        <Track from={-6296} to={6124} />
      </Layer>
      <Layer over className="board-lit">
        <g className="hidden md:inline"><SignalLamps x={541} /></g>
      </Layer>
      <Layer over>
        <g className="hidden md:inline"><SignalLight x={541} /></g>
      </Layer>
      <div className="engine absolute inset-0" style={{ visibility: 'hidden' }}><Cars lettering={lettering} /></div>
      <style jsx global>{`
        .rod { transform: translateX(9px); }
        .night .eerie { fill: #a6f56c; }
        .departing { opacity: 0.62; transition: opacity 0.2s; }
        .station { transform-origin: 135.7% 75%; transition: transform 0.25s ease-out; }
        .station:hover, .station:focus-visible { transform: scale(1.015); outline: none; }
        .station:hover .departing, .station:focus-visible .departing { opacity: 1; }
        .place .station { pointer-events: none; }
        .station .station-area { pointer-events: auto; cursor: pointer; }
        @media (prefers-reduced-motion: reduce) { .station { transition: none; } }
        /* only the engine itself can be pressed, wherever it is */
        .place .train { pointer-events: none; }
        .train .engine svg > * { pointer-events: auto; cursor: pointer; }
        .train .engine .smoke, .train .engine .glow { pointer-events: none; }
      `}</style>
    </button>
    </>
  );
}
