import { useEffect, useRef, useState } from 'react';
import { gearPath, press, spoken, start } from './objects';

// The four app objects, drawn like the buildings: flat colors and thick outlines.
const ink = '#2f2430';
const box = '[container-type:inline-size]';
const chunky = { fontFamily: "'Arial Rounded MT Bold', Nunito, sans-serif", fontWeight: 700 };

const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', 'C', '0', '=', '+'];

// Off until you point at it (or tap it); then the screen lights and the keys work.
const typed = { '/': '÷', '*': '×', '-': '−', '+': '+', '=': '=', Enter: '=', c: 'C', C: 'C', Escape: 'C' };

export function Calculator() {
  const ref = useRef(null);
  const [state, setState] = useState(start);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const type = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = /^[0-9]$/.test(event.key) ? event.key : typed[event.key];
      // Enter on a focused key already clicks it
      if (!key || (event.key === 'Enter' && document.activeElement?.matches('a, button'))) return;
      event.preventDefault();
      setState((s) => press(s, key));
    };
    // touch screens have no "leave", so a tap anywhere else switches it off
    const away = (event) => { if (!ref.current.contains(event.target)) setOn(false); };
    window.addEventListener('keydown', type);
    document.addEventListener('pointerdown', away);
    return () => {
      window.removeEventListener('keydown', type);
      document.removeEventListener('pointerdown', away);
    };
  }, [on]);
  return (
    <div
      ref={ref}
      className={`thing ${box}`}
      onPointerEnter={() => setOn(true)}
      onPointerDown={() => setOn(true)}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setOn(false); }}
      onFocus={(event) => { if (event.target.matches(':focus-visible')) setOn(true); }}
      onBlur={(event) => { if (event.relatedTarget && !ref.current.contains(event.relatedTarget)) setOn(false); }}
    >
      <div className="rounded-[15cqw] border-[6cqw] border-[#2f2430] bg-[#6f8fe8] p-[7cqw]" style={chunky}>
        <output className={`block rounded-[6cqw] border-[4cqw] border-[#2f2430] px-[5cqw] py-[3cqw] text-right text-[17cqw] leading-none overflow-hidden text-[#2f2430] transition-colors duration-200 ${on ? 'bg-[#dcffb0] shadow-[0_0_9cqw_rgba(220,255,176,0.95)]' : 'bg-[#66736a]'}`}>
          {on ? state.text.replace('-', '−') : '\u00a0'}
        </output>
        <div className="mt-[6cqw] grid grid-cols-4 gap-[4cqw]">
          {keys.map((key) => (
            <button
              key={key}
              onClick={() => on && setState((s) => press(s, key))}
              aria-label={spoken[key] ?? key}
              className={`h-[17cqw] rounded-[5cqw] text-[13cqw] leading-none text-[#2f2430] active:translate-y-[1cqw] ${/[0-9]/.test(key) ? 'bg-[#fff8e3]' : key === 'C' ? 'bg-[#f08a76]' : 'bg-[#ffd25e]'}`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// `count` things from the list, none of which are showing now
const draw = (list, count, showing) => {
  const left = list.filter((item) => !showing.includes(item));
  return Array.from({ length: count }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
};

// --- Planetaria: three of the eight planets at a time, listed outward from the sun.
const planets = [
  { name: 'Mercury', size: 9, color: '#b3aaa4' },
  { name: 'Venus', size: 13, color: '#f3d08a' },
  { name: 'Earth', size: 14, color: '#5b9be6', extra: <path d="M-8 -5 Q-3 -10 1 -5 Q0 1 -5 1Z M2 4 Q8 1 9 5 Q6 10 3 9Z" fill="#6cc06a" stroke="none" /> },
  { name: 'Mars', size: 11, color: '#e0603f' },
  { name: 'Jupiter', size: 21, color: '#edbd8a', extra: <><path d="M-16 -6 H16 M-16 5 H12" stroke="#c07f52" strokeWidth="4" /><circle cx="8" cy="5" r="3.5" fill="#d9573f" stroke="none" /></> },
  { name: 'Saturn', size: 16, color: '#f0c27a', ring: <ellipse rx="30" ry="8" fill="#fff0cf" strokeWidth="6" transform="rotate(-12)" /> },
  { name: 'Uranus', size: 15, color: '#9fe6e4', ring: <ellipse rx="6" ry="25" fill="none" strokeWidth="4" transform="rotate(14)" /> },
  { name: 'Neptune', size: 15, color: '#4668d6', extra: <path d="M-7 -4 H4 M-2 4 H8" stroke="#8fa8f5" strokeWidth="3" /> },
];
// The inner arms are shorter and go around faster, like the real thing. They also sit higher
// on the column (smaller y), so each one clears the uprights of the longer arms below it.
const orbits = [{ radius: 40, speed: 0.9, y: -1 }, { radius: 66, speed: 0.55, y: 10 }, { radius: 93, speed: 0.34, y: 21 }];

// Back to front order for the arms, planets and center column, given where each planet is.
// Two parts only need comparing where they cross, and there the one further back goes first.
function layers(spots) {
  const parts = [{ id: 'column', depth: 0 }, ...spots.flatMap((spot, i) => [{ id: `arm${i}`, i, arm: true, ...spot }, { id: `ball${i}`, i, ...spot }])];
  const behind = (a, b) => {
    if (a.id === 'column') return b.depth >= 0;
    if (b.id === 'column') return a.depth < 0;
    if (a.i === b.i) return Boolean(a.arm);
    if (!a.arm && !b.arm) return Math.abs(a.x - b.x) < 45 && a.depth < b.depth;
    if (a.x * b.x <= 0) return false;
    // how far back an arm is where it passes the other part
    const reach = a.arm && b.arm ? Math.min(Math.abs(a.x), Math.abs(b.x)) : Math.abs(a.arm ? b.x : a.x);
    const at = (part) => (part.arm ? part.depth * (reach / Math.abs(part.x)) : part.depth);
    if ((a.arm && reach > Math.abs(a.x) + 10) || (b.arm && reach > Math.abs(b.x) + 10)) return false;
    return at(a) < at(b);
  };
  const left = parts.sort((a, b) => a.depth - b.depth);
  const order = [];
  while (left.length) {
    const next = Math.max(0, left.findIndex((part) => !left.some((other) => other !== part && behind(other, part))));
    order.push(left.splice(next, 1)[0].id);
  }
  return order;
}

export function SolarSystem() {
  const ref = useRef(null);
  const lifted = useRef(false);
  const swapped = useRef(-Infinity);
  const [shown, setShown] = useState([2, 4, 5]);
  const redraw = () => setShown((now) => draw([0, 1, 2, 3, 4, 5, 6, 7], 3, now).sort((a, b) => a - b));
  // a random three on every visit; the drawing stays hidden until they're picked
  useEffect(() => setShown(draw([0, 1, 2, 3, 4, 5, 6, 7], 3, []).sort((a, b) => a - b)), []);
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = ref.current;
    const part = (id) => stage.querySelector(`[data-part="${id}"]`);
    const gear = stage.querySelector('.gear');
    const angles = [4.2, 2.7, 0.4];
    const crank = stage.querySelector('.crank');
    const knob = stage.querySelector('.knob');
    let turned = 0;
    let cranked = 0;
    let tilt = 0;
    let stacked = '';
    let last;
    let frame;
    const tick = (now) => {
      const passed = Math.min((now - (last ?? now)) / 1000, 0.1);
      last = now;
      if (!still) {
        turned += passed * 22;
        orbits.forEach((orbit, i) => { angles[i] += passed * orbit.speed; });
      }
      tilt += ((lifted.current ? 0.3 : 0) - tilt) * Math.min(1, passed * 7);
      // the crank has two positions: handle up, or half a turn to handle down while the arms are raised
      cranked += ((lifted.current ? Math.PI : 0) - cranked) * (still ? 1 : Math.min(1, passed * 14));
      const handle = [60 + Math.sin(cranked) * 6, 54 - Math.cos(cranked) * 15];
      crank.setAttribute('d', `M40 54 H60 L${handle[0]} ${handle[1]}`);
      knob.setAttribute('cx', handle[0]);
      knob.setAttribute('cy', handle[1]);
      gear.setAttribute('transform', `rotate(${-turned})`);
      // new planets pop in. Not a CSS animation: restacking the parts would restart it.
      const left = 1 - Math.min(1, Math.max(0, (now - swapped.current) / 400));
      const pop = still ? 1 : 1 - 2.7 * left ** 3 + 1.7 * left ** 2;
      stage.querySelectorAll('.world').forEach((world) => world.setAttribute('transform', `scale(${pop})`));
      const spots = orbits.map(({ radius, y: base }, i) => {
        const x = Math.cos(angles[i]) * radius * Math.cos(tilt);
        const depth = Math.sin(angles[i]) * radius * Math.cos(tilt);
        const y = depth * 0.17 - radius * Math.sin(tilt);
        part(`arm${i}`).querySelectorAll('line').forEach((line, inner) => {
          // It starts on the column's surface, not its center. Right as it goes from front to
          // back, its square dark end sits on the column's dark outline and the gold stops at
          // the edge, so there's no gap and nothing on the column to vanish.
          const start = inner ? 9.2 : 6.5;
          line.setAttribute('x1', Math.cos(angles[i]) * start);
          line.setAttribute('y1', base + Math.sin(angles[i]) * start * 0.17);
          line.setAttribute('x2', x);
          line.setAttribute('y2', base + y + 0.1);
        });
        const elbow = part(`arm${i}`).querySelector('circle');
        elbow.setAttribute('cx', x);
        elbow.setAttribute('cy', base + y);
        part(`ball${i}`).setAttribute('transform', `translate(${x} ${y})`);
        return { x, depth };
      });
      const order = layers(spots);
      if (order.join() !== stacked) {
        stacked = order.join();
        order.forEach((id) => stage.appendChild(part(id)));
      }
      stage.style.visibility = 'visible';
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <button
      onClick={() => {
        swapped.current = performance.now();
        redraw();
      }}
      onPointerEnter={(event) => { lifted.current = event.pointerType === 'mouse'; }}
      onPointerLeave={() => { lifted.current = false; }}
      onFocus={(event) => { if (event.target.matches(':focus-visible')) lifted.current = true; }}
      onBlur={() => { lifted.current = false; }}
      aria-label={`${shown.map((i) => planets[i].name).join(', ')}. Show different planets`}
      className="block w-full"
    >
      <svg viewBox="-106 -68 212 186" className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M-90 -66 H90 V114 H-90Z" fill="transparent" />
        <g ref={ref} style={{ visibility: 'hidden' }}>
          <g data-part="column" stroke={ink} strokeWidth="8">
            {/* built like the old brass ones: curved legs, a column, and a drum with a crank */}
            {['M0 90 V112', 'M0 88 C-26 84 -30 110 -54 110', 'M0 88 C26 84 30 110 54 110'].map((leg) => (
              <g key={leg} fill="none"><path d={leg} strokeWidth="17" /><path d={leg} stroke="#d99a3a" strokeWidth="7" /></g>
            ))}
            <path d="M-6 90 V-10 H6 V90Z" fill="#f2b84b" strokeWidth="6.5" />
            <path className="crank" d="M40 54 H60 L60 39" fill="none" strokeWidth="6" />
            <circle className="knob" cx="60" cy="39" r="7" fill="#c98a52" strokeWidth="5" />
            <path d="M-43 45 V61 A43 7 0 0 0 43 61 V45Z" fill="#d99a3a" strokeWidth="6.5" />
            <ellipse cy="45" rx="43" ry="7.5" fill="#ffd25e" strokeWidth="6.5" />
            <path d="M-6 47 V-10 H6 V47Z" fill="#f2b84b" strokeWidth="6.5" />
            <g transform="translate(0 84) scale(0.72)">
              <path d={gearPath(10)} fill="#ffd25e" strokeWidth="8" className="gear" />
              <circle r="6" fill={ink} stroke="none" />
            </g>
            <circle cy="-32" r="19" fill="#ffc93d" />
          </g>
          {orbits.map(({ y }, i) => (
            <g key={`arm${i}`} data-part={`arm${i}`} strokeLinecap="butt">
              <circle r="6" fill={ink} />
              <line x1="0" y1={y} stroke={ink} strokeWidth="12" />
              <line x1="0" y1={y} stroke="#f2b84b" strokeWidth="4" />
            </g>
          ))}
          {orbits.map(({ y }, i) => {
            const { name, size, color, extra, ring } = planets[shown[i]];
            return (
              <g key={`ball${i}`} data-part={`ball${i}`} stroke={ink} strokeWidth="6.5">
                <line y1={y} y2="-28" />
                <g transform="translate(0 -32) scale(0.8)"><g key={name} className="world">{ring}<circle r={size} fill={color} />{extra}</g></g>
              </g>
            );
          })}
        </g>
      </svg>
    </button>
  );
}

// --- Bits & Bobs: a tin of odds and ends. Each is drawn standing on 0,0, the tin's rim.
const bits = {
  record: <g transform="translate(0 -38)"><circle r="36" fill="#5a5a68" /><circle r="24" fill="none" stroke="#8b8b9b" strokeWidth="4" /><circle r="12" fill="#ffd25e" strokeWidth="6" /></g>,
  book: <><path d="M-21 -80 H21 V20 H-21Z" fill="#e8574a" /><path d="M-9 -62 H9" stroke="#fff4da" strokeWidth="7" /></>,
  elephant: (
    <g transform="translate(8 -26)">
      <ellipse cx="22" cy="20" rx="30" ry="26" fill="#b5caec" />
      <path d="M-22 6 C-46 8 -48 -14 -40 -30" fill="none" strokeWidth="27" />
      <circle cx="-4" cy="0" r="25" fill="#b5caec" />
      <path d="M-18 6 C-46 8 -48 -14 -40 -30" fill="none" stroke="#b5caec" strokeWidth="11" />
      <ellipse cx="12" cy="2" rx="13" ry="18" fill="#8fabd9" strokeWidth="7" />
      <circle cx="-15" cy="-6" r="4" fill={ink} stroke="none" />
    </g>
  ),
  duck: (
    <>
      <path d="M-30 14 C-34 -20 0 -24 12 -16 C24 -14 32 -24 38 -30 C42 -4 34 14 20 20Z" fill="#ffd25e" />
      <path d="M-26 -42 L-46 -36 L-26 -29Z" fill="#f58a35" strokeWidth="7" />
      <circle cx="-8" cy="-42" r="23" fill="#ffd25e" /><circle cx="-15" cy="-47" r="4" fill={ink} stroke="none" />
    </>
  ),
  shell: (
    <>
      <path d="M0 14 C-44 -6 -44 -44 -28 -56 C-20 -66 -10 -62 0 -68 C10 -62 20 -66 28 -56 C44 -44 44 -6 0 14Z" fill="#ffb3a7" />
      <path d="M0 6 V-54 M-4 4 L-20 -46 M4 4 L20 -46" stroke="#e07a70" strokeWidth="5" />
    </>
  ),
  stamp: (
    <>
      <path d="M-28 -72 H28 V14 H-28Z" fill="#fff4da" strokeDasharray="0.1 13.5" />
      <path d="M-26 -70 H26 V14 H-26Z" fill="#fff4da" stroke="none" />
      <path d="M-17 -60 H17 V0 H-17Z" fill="#7cc4ee" strokeWidth="5" /><path d="M-16 -14 L-4 -36 L5 -22 L10 -29 L16 -16 V0 H-16Z" fill="#4f9d5b" stroke="none" />
    </>
  ),
  camera: (
    <>
      <path d="M-14 -54 L-9 -66 H9 L14 -54Z" fill="#8b8b9b" /><path d="M-38 -54 H38 V14 H-38Z" fill="#4e7f8c" />
      <circle cy="-22" r="19" fill="#fff4da" /><circle cy="-22" r="9" fill="#5a5a68" strokeWidth="6" /><circle cx="27" cy="-43" r="4" fill="#ffd25e" stroke="none" />
    </>
  ),
  dice: (
    <>
      <rect x="-28" y="-56" width="56" height="56" rx="9" fill="#fff4da" />
      {[[-14, -42], [14, -42], [0, -28], [-14, -14], [14, -14]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5.5" fill="#e8574a" stroke="none" />)}
    </>
  ),
  key: <><path d="M-5 -40 H5 V20 H-5Z" fill="#ffd25e" strokeWidth="7" /><circle cy="-56" r="21" fill="#ffd25e" /><circle cy="-56" r="8" fill="#a8703f" strokeWidth="7" /></>,
  rocket: (
    <>
      <path d="M-18 -26 L-34 -2 V16 H34 V-2 L18 -26Z" fill="#e8574a" /><path d="M-20 14 V-40 C-20 -62 -8 -76 0 -84 C8 -76 20 -62 20 -40 V14Z" fill="#fff4da" />
      <circle cy="-42" r="9" fill="#7cc4ee" strokeWidth="7" />
    </>
  ),
  baseball: <g transform="translate(0 -30)"><circle r="31" fill="#fffaf0" /><path d="M-20 -21 Q-5 0 -20 21 M20 -21 Q5 0 20 21" fill="none" stroke="#e8574a" strokeWidth="5" /></g>,
  marble: <g transform="translate(0 -24)"><circle r="27" fill="#9b6fc0" /><path d="M-15 8 Q-4 -20 6 -2 T16 -8" fill="none" stroke="#ffd25e" strokeWidth="7" /></g>,
};
// two at the back, one in front between them
const slots = [[50, -9], [150, 9], [100, 0]];

export function CookieTin() {
  // filled once in the browser, so every visit is different (the page itself is built ahead of time)
  const [inside, setInside] = useState([]);
  const [away, setAway] = useState(false);
  const wait = useRef(null);
  const refill = () => setInside((now) => draw(Object.keys(bits), 3, now.map(([name]) => name)).map((name) => [name, Math.round(Math.random() * 16 - 8)]));
  useEffect(() => {
    refill();
    return () => clearTimeout(wait.current);
  }, []);
  // everything drops into the tin, and three other things come up
  const shuffle = () => {
    if (away) return;
    setAway(true);
    wait.current = setTimeout(() => {
      refill();
      setAway(false);
    }, 280);
  };
  return (
    <button onClick={shuffle} aria-label={inside.length ? `A tin with a ${inside.map(([name]) => name).join(', a ')}. Shuffle` : 'A tin'} className={`tin block w-full ${away ? 'tin-away' : ''}`}>
      <svg viewBox="0 0 200 148" className="block w-full overflow-visible" stroke={ink} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M14 -30 H186 V143 H14Z" fill="transparent" stroke="none" />
        <ellipse cx="100" cy="52" rx="82" ry="9" fill="#1f4f4c" />
        {inside.map(([name, tilt], i) => (
          <g key={i} transform={`translate(${slots[i][0]} 52)`}>
            <g className="bit" style={{ transitionDelay: `${i * 45}ms` }}><g transform={`rotate(${slots[i][1] + tilt}) scale(0.92)`}>{bits[name]}</g></g>
          </g>
        ))}
        {/* the tin, seen from the front like everything else on the shelf */}
        <path d="M18 52 A82 9 0 0 0 182 52 V135 A82 8 0 0 1 18 135Z" fill="#35a596" />
        {[[36, 7], [64, 12], [100, 15], [136, 12], [164, 7]].map(([x, w]) => {
          const y = 100 - Math.abs(x - 100) * 0.05;
          return <path key={x} d={`M${x} ${y - 21} L${x + w} ${y} L${x} ${y + 21} L${x - w} ${y}Z`} fill="#fff4da" strokeWidth="5" />;
        })}
        <path d="M18 52 A82 9 0 0 0 182 52 V63 A82 9 0 0 1 18 63Z M18 126 A82 8 0 0 0 182 126 V135 A82 8 0 0 1 18 135Z" fill="#ffd25e" strokeWidth="6" />
      </svg>
      <style jsx global>{`
        .bit { transition: transform 0.35s cubic-bezier(0.3, 1.7, 0.5, 1); }
        @media (hover: hover) { .tin:hover .bit { transform: translateY(-13px); } }
        .tin:focus-visible .bit { transform: translateY(-13px); }
        .tin.tin-away .bit { transform: translateY(66px) scale(0.6); transition: transform 0.2s ease-in; transition-delay: 0s !important; }
        @media (prefers-reduced-motion: reduce) { .bit, .tin.tin-away .bit { transition: none; } }
      `}</style>
    </button>
  );
}

// A turned-up page corner that curls further on hover, to say there's more behind it.
// Spread `handlers` on the link or button; `curl` is the corner's size right now.
export function useCurl(rest, open) {
  const [curl, setCurl] = useState(rest);
  const now = useRef(rest);
  const frame = useRef(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const to = (target) => {
    cancelAnimationFrame(frame.current);
    const from = now.current;
    const began = performance.now();
    const length = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 240;
    const tick = (time) => {
      const part = Math.min(1, Math.max(0, (time - began) / length));
      now.current = from + (target - from) * (1 - (1 - part) ** 3);
      setCurl(now.current);
      if (part < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const handlers = {
    onPointerEnter: (event) => { if (event.pointerType === 'mouse') to(open); },
    onPointerLeave: () => to(rest),
    onFocus: (event) => { if (event.target.matches(':focus-visible')) to(open); },
    onBlur: () => to(rest),
  };
  return [curl, handlers];
}

// drawn with the page's bottom right corner at 0,0: the next page, then the fold over it
export const Corner = ({ curl, under = '#fffdf6' }) => (
  <>
    <path d={`M0 ${-curl} V0 H${-curl}Z`} fill={under} />
    <path d={`M0 ${-curl} Q${-curl * 0.55} ${-curl * 0.82} ${-curl * 0.95} ${-curl * 0.95} Q${-curl * 0.82} ${-curl * 0.55} ${-curl} 0Z`} fill="#e2d3a8" />
  </>
);

// --- Countdown: a tear-off calendar with a picture for each holiday.
const spin = (n, draw) => [...Array(n)].map((_, i) => <g key={i} transform={`rotate(${(360 / n) * i})`}>{draw(i)}</g>);

const holidays = {
  "New Year's Day": ['#3f4a8a', (
    <g strokeWidth="6" strokeLinecap="round">
      <g transform="translate(-34 6)" stroke="#ff9db0">{spin(8, () => <path d="M0 -9 V-22" />)}</g>
      <g transform="translate(22 -4)" stroke="#ffd25e">{spin(10, () => <path d="M0 -12 V-31" />)}</g>
    </g>
  )],
  "Valentine's Day": ['#f9b3c0', <path d="M0 31 C-62 -4 -32 -42 0 -16 C32 -42 62 -4 0 31Z" fill="#e8574a" />],
  "St. Patrick's Day": ['#8fd0a0', (
    <>
      <path d="M1 8 Q3 25 15 34" fill="none" strokeWidth="13" /><path d="M1 8 Q3 25 15 34" fill="none" stroke="#3f8f4f" strokeWidth="5" />
      {[-90, 25, 155].map((turn) => <path key={turn} transform={`rotate(${turn + 90}) translate(0 -3)`} d="M0 3 C-24 -8 -22 -31 -9 -31 C-3 -31 0 -27 0 -23 C0 -27 3 -31 9 -31 C22 -31 24 -8 0 3Z" fill="#4fae5f" strokeWidth="5" />)}
    </>
  )],
  Easter: ['#b9dc8f', (
    <>
      <path d="M0 -34 C20 -34 29 -6 29 8 A29 26 0 0 1 -29 8 C-29 -6 -20 -34 0 -34Z" fill="#fff4da" />
      <path d="M-26 -4 L-13 6 L0 -4 L13 6 L26 -4" fill="none" stroke="#9b6fc0" />
      <path d="M-24 19 H24" stroke="#f08aa0" />
    </>
  )],
  // a poppy, worn to remember
  'Memorial Day': ['#a9d8f0', (
    <>
      <path d="M2 14 Q4 28 -4 37" fill="none" strokeWidth="12" /><path d="M2 14 Q4 28 -4 37" fill="none" stroke="#4f9d5b" strokeWidth="4.500" />
      <path d="M-4 -8 C-22 -20 -20 -37 0 -36 C20 -37 22 -20 4 -8Z" fill="#d8433f" />
      <path d="M0 -8 C-10 -28 -38 -26 -36 -5 C-35 14 -12 16 0 -4Z M0 -8 C10 -28 38 -26 36 -5 C35 14 12 16 0 -4Z" fill="#e8574a" />
      <path d="M0 -8 C-14 -2 -18 20 0 21 C18 20 14 -2 0 -8Z" fill="#e8574a" />
      <circle cy="-6" r="8.500" fill={ink} stroke="none" /><circle cy="-6" r="3" fill="#ffd25e" stroke="none" />
    </>
  )],
  'the Fourth of July': ['#4a6fc0', (
    <>
      <path d="M-93 24 H93 M-93 -24 H93" stroke="#e8574a" strokeWidth="13" />
      <path d="M0 -36 L10.5 -13 L35 -10 L17 7 L22 32 L0 19 L-22 32 L-17 7 L-35 -10 L-10.5 -13Z" fill="#fff4da" />
    </>
  )],
  'Labor Day': ['#5b9bc4', (
    <>
      <path d="M-33 14 C-33 -40 33 -40 33 14Z" fill="#ffd25e" />
      <path d="M-9 -26 V-34 H9 V-26 L7 2 H-7Z" fill="#ffe59a" strokeWidth="5" />
      <path d="M-43 13 Q0 3 43 13 Q43 24 36 24 H-36 Q-43 24 -43 13Z" fill="#f3b93f" />
    </>
  )],
  Halloween: ['#6d4a94', (
    <>
      <path d="M0 -18 Q0 -32 11 -35" fill="none" stroke="#62ab5f" strokeWidth="10" />
      <ellipse cy="6" rx="38" ry="26" fill="#f58a35" />
      <path d="M-20 2 L-13 -9 L-6 2Z M20 2 L13 -9 L6 2Z M-22 12 Q0 30 22 12 L10 14 L0 11 L-10 14Z" fill={ink} stroke="none" />
    </>
  )],
  Thanksgiving: ['#f3c46b', (
    <>
      {['#c8503f', '#f79a3e', '#a8703f', '#f79a3e', '#c8503f'].map((color, i) => <ellipse key={i} cy="-20" rx="11" ry="21" fill={color} strokeWidth="5" transform={`translate(0 17) rotate(${i * 38 - 76})`} />)}
      <circle cy="17" r="17" fill="#8a5a35" />
      <circle cx="-6" cy="11" r="3" fill={ink} stroke="none" /><circle cx="6" cy="11" r="3" fill={ink} stroke="none" />
      <path d="M-5 17 H5 L0 25Z" fill="#ffd25e" strokeWidth="3" />
    </>
  )],
  Christmas: ['#e8574a', (
    <>
      <path d="M-6 22 H6 V34 H-6Z" fill="#8a5a35" />
      <path d="M0 -29 L19 -5 H11 L30 23 H-30 L-11 -5 H-19Z" fill="#4f9d5b" />
      <circle cx="-9" cy="13" r="4" fill="#ffd25e" stroke="none" /><circle cx="8" cy="8" r="4" fill="#ff9db0" stroke="none" />
      <circle cy="-30" r="7" fill="#ffd25e" strokeWidth="4" />
    </>
  )],
};

const shortNames = { "New Year's Day": "New Year's", "Valentine's Day": "Valentine's", "St. Patrick's Day": "St. Patrick's", 'the Fourth of July': 'July 4th' };

function Page({ event, curl }) {
  const name = shortNames[event.name] ?? event.name;
  const [color, picture] = holidays[event.name];
  return (
    <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
      <path d="M10 26 H190 V232 H10Z" fill="#fff8e3" />
      <path d="M10 26 H190 V118 H10Z" fill={color} />
      <g transform="translate(100 78) scale(0.92)">{picture}</g>
      <g fill={ink} stroke="none" textAnchor="middle" style={chunky}>
        <text x="100" y="147" fontSize={name.length > 10 ? 23 : 27}>{name}</text>
        <text x="100" y="210" fontSize={event.days > 99 ? 58 : 66}>{event.days}</text>
      </g>
      <g transform="translate(190 232)"><Corner curl={curl} /></g>
    </g>
  );
}

// The town keeps the page it's on, since that sets the season (seasons.js)
export function Calendar({ calendar: { events, page, next } }) {
  const [curl, handlers] = useCurl(26, 42);
  const at = (i) => events[i % events.length];
  return (
    <div className={box}>
      <button onClick={next} {...handlers} className="holidays block w-full" aria-label={events ? `${at(page).days} ${at(page).days === 1 ? 'day' : 'days'} until ${at(page).name}. Next holiday` : 'Countdown'}>
        <svg viewBox="0 0 200 250" className="block w-full overflow-visible" aria-hidden="true">
          <path d="M10 40 H190 V246 H10Z" fill="#d9c896" stroke={ink} strokeWidth="7" strokeLinejoin="round" />
          <path d="M14 239 H186" stroke={ink} strokeWidth="3" />
          {events && <Page event={at(page)} curl={curl} />}
          {events && page > 0 && <g key={page} className="torn"><Page event={at(page - 1)} curl={curl} /></g>}
          <path d="M4 14 H196 V38 H4Z" fill="#b87c48" stroke={ink} strokeWidth="7" strokeLinejoin="round" />
          <path d="M50 4 V26 M150 4 V26" stroke={ink} strokeWidth="13" strokeLinecap="round" />
        </svg>
      </button>
      <style jsx global>{`
        .torn { transform-origin: 20px 30px; pointer-events: none; animation: torn 0.55s ease-in forwards; }
        @keyframes torn { 30% { transform: rotate(7deg); opacity: 1; } to { transform: translate(24px, 110px) rotate(32deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .torn { display: none; } }
      `}</style>
    </div>
  );
}
