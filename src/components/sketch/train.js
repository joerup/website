import { useEffect, useRef } from 'react';
import SoftLight from './glow';
import Platform from './platform';
import { festive } from './christmas-tree';
import { useSeason } from './seasons';
import Signal from './signal';
import SnowCap from './snow-cap';
import StringLights from './string-lights';
import { showTime } from './station-clock';
import whistle from './whistle';

// A steam train on the line that runs along the front of the town. It keeps to a timetable: every ten minutes on the town's own
// clock it pulls in just after :09, :19, :29... and leaves at :10, :20, :30 on the dot. Press it and it whistles.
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

const Wheel = ({ x, r }) => (
  <g transform={`translate(${x} ${140 - r})`}>
    <g className="wheel" data-r={r}>
      <circle r={r - 2} fill="#d8433f" strokeWidth="4" />
      <path d={[0, 45, 90, 135].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180) * (r - 4), Math.sin((a * Math.PI) / 180) * (r - 4)]; return `M${-c.toFixed(2)} ${-s.toFixed(2)} L${c.toFixed(2)} ${s.toFixed(2)}`; }).join(' ')} strokeWidth="2.500" />
      <circle r={r * 0.24} fill="#ffd25e" strokeWidth="2.500" />
    </g>
  </g>
);

// the engine, its coal and the passenger car, decorated for Christmas
export const Cars = ({ lettering }) => {
  const dressed = useSeason().festive;
  return (
    <>
      <ellipse className="shadow-day" cx="152" cy="137" rx="146" ry="10" fill="#2f2430" opacity="0.28" stroke="none" />
      <ellipse className="shadow-day" cx="407" cy="137" rx="106" ry="10" fill="#2f2430" opacity="0.28" stroke="none" />
      <g className="dims">
        {[0, 1, 2, 3].map((i) => <circle key={i} className="smoke" cx="55" cy="6" r="10" fill="#fff" stroke="none" style={{ animationDelay: `${i * -1.5}s` }} />)}
        {/* the passenger car */}
        <path d="M294 113 H314" strokeWidth="6" />
        <path d="M310 42 H504 V110 H310Z" fill="#c43f3a" />
        <path d="M336 84 H478 V101 H336Z" fill="none" stroke="#ffd25e" strokeWidth="2" />
        <path d="M315 50 H333 V108 H315Z M481 50 H499 V108 H481Z" fill="#8f2b2c" strokeWidth="3" />
        <path d="M328 82 V88 M486 82 V88" stroke="#ffd25e" strokeWidth="2.500" />
        <path d="M330 24 Q332 15 342 15 H472 Q482 15 484 24Z" fill="#6a6379" />
        <path d="M300 42 V36 Q304 23 322 23 H492 Q510 23 514 36 V42Z" fill="#4a4458" />
        <path d="M304 107 H510 V117 H304Z" fill="#4a4458" />
        <path d="M322 117 H374 V124 H322Z M440 117 H492 V124 H440Z" fill="#4a4458" strokeWidth="3" />
        <Wheel x={334} r={13} /><Wheel x={362} r={13} /><Wheel x={452} r={13} /><Wheel x={480} r={13} />
        {/* the tender, full of coal */}
        <path d="M218 113 H236" strokeWidth="6" />
        <path d="M237 76 Q238 63 249 66 Q254 54 266 61 Q279 54 283 66 Q291 66 291 76Z" fill="#4a4458" />
        <path d="M234 74 H294 V112 H234Z" fill="#3f7cba" />
        <path d="M241 82 H287 V105 H241Z" fill="none" stroke="#ffd25e" strokeWidth="2" />
        <text x="264" y="100" textAnchor="middle" fontSize="17" letterSpacing="1" fill="#ffe9a8" stroke="none" style={lettering}>JR</text>
        <path d="M230 110 H298 V119 H230Z" fill="#c43f3a" />
        {/* the boiler, with its chimney and dome */}
        <path d="M48 58 L44 24 H66 L62 58Z M37 12 H73 V24 H37Z" fill="#4a4458" />
        <path d="M94 60 V48 Q94 35 107 35 Q120 35 120 48 V60Z" fill="#ffd25e" />
        <path d="M136 60 V46 M131 46 H141" />
        <path d="M52 58 H162 V106 H52Z" fill="#3f7cba" />
        <path d="M64 68 H154" stroke="#7fb0e0" strokeWidth="5" />
        <path d="M80 58 H87 V106 H80Z M126 58 H133 V106 H126Z" fill="#ffd25e" strokeWidth="3" />
        <path d="M32 56 H60 V106 H32 Q26 81 32 56Z" fill="#4a4458" />
        {/* the cab */}
        <path d="M156 34 H218 V108 H156Z" fill="#35689e" />
        <path d="M147 34 V26 Q186 12 227 26 V34Z" fill="#c43f3a" />
        <path d="M163 78 H211 V101 H163Z" fill="none" stroke="#ffd25e" strokeWidth="2" />
        {/* the frame, and the grille that clears the way */}
        <path d="M30 104 H222 V114 H30Z" fill="#c43f3a" />
        <path d="M34 114 L4 138 H42 V114Z" fill="#c43f3a" />
        <path d="M35 116 L15 137 M38 118 L28 137" strokeWidth="3" />
        {/* in winter, snow on the roofs and the coal */}
        <SnowCap on={[[303, 37], [312, 26], [340, 16], [474, 16], [502, 26], [511, 37]]} deep={8} line={3.5} ink={ink} />
        <SnowCap on={[[149, 27], [187, 18], [225, 27]]} deep={7} line={3.5} ink={ink} />
        <SnowCap on={[[241, 68], [264, 60], [287, 68]]} deep={6} line={3} ink={ink} />
        <Wheel x={57} r={13} /><Wheel x={85} r={13} /><Wheel x={123} r={21} /><Wheel x={173} r={21} /><Wheel x={250} r={13} /><Wheel x={280} r={13} />
        <g transform="translate(123 119)"><g className="rod" data-r={21}>
          <path d="M0 0 H50" strokeWidth="9" /><path d="M0 0 H50" stroke="#c9cfda" strokeWidth="4" />
        </g></g>
      </g>
      {/* lit at night: the lamp, the driver's window and the passengers' */}
      <path d="M168 45 H206 V70 H168Z" fill="#ffe39a" />
      <path d="M187 45 V70" strokeWidth="3" />
      <path d="M343 51 h26 v24 h-26Z M377 51 h26 v24 h-26Z M411 51 h26 v24 h-26Z M445 51 h26 v24 h-26Z M319 55 h10 v18 h-10Z M485 55 h10 v18 h-10Z" fill="#ffe39a" strokeWidth="3.500" />
      {dressed && (
        <>
          <StringLights id="car-lights" from={[304, 41]} to={[510, 41]} swags={5} colors={festive} />
          <g className="dims">
            <circle cx="34" cy="82" r="12" fill="none" strokeWidth="11.500" /><circle cx="34" cy="82" r="12" fill="none" stroke="#3f9158" strokeWidth="6.500" />
            <g fill="#ff5d55" stroke="none"><circle cx="24" cy="76" r="2" /><circle cx="43" cy="75" r="2" /><circle cx="45" cy="87" r="2" /><circle cx="23" cy="87" r="2" /></g>
            <path d="M34 93 L25 88 V99Z M34 93 L43 88 V99Z" fill="#e8413c" strokeWidth="2.500" /><circle cx="34" cy="93.500" r="2.600" fill="#e8413c" strokeWidth="2.200" />
          </g>
        </>
      )}
      <g className="glow" stroke="none">
        <linearGradient id="headlight" x1="1" x2="0"><stop offset="0" stopColor="#ffe6a3" stopOpacity="0.5" /><stop offset="1" stopColor="#ffe6a3" stopOpacity="0" /></linearGradient>
        <path d="M18 44 L-90 22 V112 L18 58Z" fill="url(#headlight)" />
        <SoftLight id="train-light" strength={0.4} />
        <circle cx="20" cy="51" r="40" fill="url(#train-light)" />
        <circle cx="187" cy="58" r="44" fill="url(#train-light)" />
        <ellipse cx="407" cy="63" rx="125" ry="50" fill="url(#train-light)" />
      </g>
      <path d="M20 42 H36 V60 H20Z" fill="#ffd25e" /><path d="M20 42 Q10 51 20 60Z" fill="#fffbe0" />
    </>
  );
};

export default function Train({ lettering }) {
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
    const display = root.querySelector('.station-clock');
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
        go(engine, (x) => `translateX(${x}px)`),
        ...[...root.querySelectorAll('.wheel')].map((wheel) => go(wheel, (x) => `rotate(${turn(wheel, x)}deg)`)),
        // around with the wheels, but always level
        ...[...root.querySelectorAll('.rod')].map((rod) => go(rod, (x) => `rotate(${turn(rod, x)}deg) translateX(9px) rotate(${-turn(rod, x)}deg)`)),
      ];
    };
    // The town's clock calls this every second, and with every frame while it's held down (see day.js). `seconds` are since midnight.
    root.keepTime = (seconds, flying) => {
      if (!root.offsetWidth) return; // it isn't there on a phone
      if (!still && width !== window.innerWidth) plan();
      const since = (seconds + (every - due) * 60) % (every * 60); // the last time it was due
      const until = every * 60 - since; // the next one
      const waiting = since < departs; // due, or already here
      const minutes = waiting ? 0 : Math.ceil(until / 60);
      showTime(display, seconds);
      const label = waiting ? 'Steam train' : `Steam train, in ${minutes} min`;
      if (root.getAttribute('aria-label') !== label) root.setAttribute('aria-label', label);
      const along = (since > departs + leaving ? -until : since) - arrives + coming; // seconds since it came into view
      const here = !flying && along >= 0 && along < coming + stop + leaving;
      engine.style.visibility = here ? 'visible' : 'hidden';
      root.disabled = !here;
      // the signal starts a few seconds ahead of the train, and goes on until it's gone
      root.classList.toggle('warning', !flying && along > -3 && along < coming + stop + leaving);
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
    <button type="button" ref={train} className="train block w-full" aria-label="Steam train" onClick={press}>
      <svg viewBox="0 0 300 156" className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="4" aria-hidden="true">
        <Signal x={541} />
        {/* beside the passenger car */}
        <g transform="translate(220 0)"><Platform lettering={lettering} /></g>
        {/* the track */}
        <g className="dims">
          <Track from={-6296} to={6124} />
        </g>
        <g className="engine" style={{ visibility: 'hidden' }}>
          <Cars lettering={lettering} />
        </g>
      </svg>
      <style jsx global>{`
        .rod { transform: translateX(9px); }
        /* only the engine itself can be pressed, wherever it is */
        .place .train { pointer-events: none; }
        .train .engine { pointer-events: auto; cursor: pointer; }
        .train .smoke, .train .glow { pointer-events: none; }
      `}</style>
    </button>
  );
}
