import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// Each app as a small object that works. Sizes are in cqw, so everything scales with the object.
const Name = ({ app, children, className = '' }) => (
  <Link href={`/${app}`} className={`hover:underline underline-offset-2 ${className}`}>
    {children}
  </Link>
);

const box = '[container-type:inline-size]';
const shadow = 'shadow-[0_1px_3px_rgba(50,38,25,0.4),0_8px_20px_rgba(50,38,25,0.28)]';

// --- Omega: a pocket calculator
const compute = (a, op, b) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[op]);
const show = (n) => {
  if (!Number.isFinite(n)) return 'Error';
  const text = String(parseFloat(n.toPrecision(9)));
  return text.length > 10 ? n.toExponential(4) : text;
};
export const start = { text: '0', total: null, op: null, fresh: true };

export function press(s, key) {
  if (key === 'C') return start;
  if (s.text === 'Error') s = start;
  const value = parseFloat(s.text);
  if (/[0-9]/.test(key)) {
    if (s.fresh) return { ...s, text: key, fresh: false };
    return s.text.length >= 9 ? s : { ...s, text: s.text === '0' ? key : s.text + key };
  }
  if (key === '.') {
    if (s.fresh) return { ...s, text: '0.', fresh: false };
    return s.text.includes('.') ? s : { ...s, text: s.text + '.' };
  }
  if (key === '√') return { ...s, text: show(Math.sqrt(value)), fresh: true, ready: true };
  if (key === 'x²') return { ...s, text: show(value * value), fresh: true, ready: true };
  // + − × ÷ =
  const pending = s.op && (!s.fresh || s.ready);
  const total = pending ? compute(s.total, s.op, value) : value;
  return { text: show(total), total, op: key === '=' ? null : key, fresh: true, ready: false };
}

const keys = ['C', '√', 'x²', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
export const spoken = { C: 'clear', '√': 'square root', 'x²': 'squared', '÷': 'divide', '×': 'times', '−': 'minus', '+': 'plus', '.': 'point', '=': 'equals' };

export function Calculator() {
  const [state, setState] = useState(start);
  return (
    <div className={box}>
      <div className={`bg-[#1d1d20] rounded-[7cqw] p-[6cqw] ${shadow}`}>
        <Name app="omega" className="block text-[#d9d9de] text-[8cqw] leading-none font-semibold">Omega</Name>
        <output className="block mt-[5cqw] bg-[#c3cfae] text-[#1c2415] rounded-[2.5cqw] px-[4cqw] py-[3cqw] text-right text-[15cqw] leading-none font-mono tabular-nums overflow-hidden">
          {state.text.replace('-', '−')}
        </output>
        <div className="mt-[5cqw] grid grid-cols-4 gap-[3cqw]">
          {keys.map((key) => (
            <button
              key={key}
              onClick={() => setState((s) => press(s, key))}
              aria-label={spoken[key] ?? key}
              className={`h-[16cqw] rounded-[4cqw] text-white text-[9cqw] leading-none font-semibold shadow-[0_0.8cqw_0_rgba(0,0,0,0.55)] active:translate-y-[0.7cqw] active:shadow-none ${key === '0' ? 'col-span-2' : ''} ${/[0-9.]/.test(key) ? 'bg-[#5b86ee]' : /[÷×−+=]/.test(key) ? 'bg-[#e0912f]' : 'bg-[#4b4fae]'}`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Planetaria: a brass orrery on a stand. One Earth year is 16 seconds, the others keep their real pace.
const planets = [
  { name: 'Saturn', arm: 88, size: 9, fill: 'saturn', years: 29.46, at: 25, ring: true },
  { name: 'Jupiter', arm: 68, size: 11.5, fill: 'jupiter', years: 11.86, at: 215 },
  { name: 'Earth', arm: 50, size: 7.5, fill: 'earth', years: 1, at: 320 },
  { name: 'Venus', arm: 33, size: 5.5, fill: 'venus', years: 0.62, at: 130 },
];
const balls = { sun: ['#fff3b8', '#ffc52e', '#c97a08'], saturn: ['#fff2cf', '#dcc084', '#80652f'], jupiter: ['#ffe3c4', '#cf9563', '#75441f'], earth: ['#bfe0ff', '#3f86d2', '#163e70'], venus: ['#fff6dc', '#e6c98d', '#8d6d32'] };

const TOOTH = 1.7; // gear radius per tooth
export function gearPath(teeth) {
  const step = (Math.PI * 2) / teeth;
  const points = [];
  for (let i = 0; i < teeth; i++) {
    [[-0.31, -2], [-0.15, 1.8], [0.15, 1.8], [0.31, -2]].forEach(([turn, out]) => {
      const a = (i + turn) * step;
      const r = teeth * TOOTH + out;
      points.push(`${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`);
    });
  }
  return `M${points.join('L')}Z`;
}

function Gear({ x, y, teeth, seconds, reverse, offset = 0 }) {
  const r = teeth * TOOTH;
  const spin = { className: reverse ? 'turn-back' : 'turn', style: { animationDuration: `${seconds}s` } };
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(1.6 2.4) rotate(${offset})`}><path d={gearPath(teeth)} fill="#5e4015" {...spin} /></g>
      <g transform={`rotate(${offset})`}><path d={gearPath(teeth)} fill="#d2a24a" {...spin} /></g>
      <circle r={r - 2} fill="url(#brass-face)" />
      <g transform={`rotate(${offset})`}>
        <g {...spin}>
          {[0, 90, 180, 270].map((a) => <circle key={a} cx={r * 0.54} r={r * 0.2} fill="#4a3110" transform={`rotate(${a})`} />)}
        </g>
      </g>
      <circle r={r * 0.2} fill="url(#ball-sun)" />
    </g>
  );
}

// where a planet is, seen from slightly above
const place = (p, seconds) => {
  const angle = (p.at / 180) * Math.PI - (seconds / (p.years * 16)) * Math.PI * 2;
  return { x: Math.cos(angle) * p.arm, y: Math.sin(angle) * p.arm * 0.27 };
};

function Arm({ planet: p, level }) {
  const y = -8 + level * 5;
  return (
    <>
      <line className="arm" x1="0" y1={y} y2={y} stroke="#6b4a1a" strokeWidth="4" strokeLinecap="round" />
      <line className="arm" x1="0" y1={y - 0.7} y2={y} stroke="#e9c777" strokeWidth="2" strokeLinecap="round" />
      <g className="planet">
        <line y1={y} y2={-26} stroke="#b88a3c" strokeWidth="2.2" />
        <g transform="translate(0 -30)">
          {p.ring && <path d="M-17 0 A17 5 0 0 1 17 0" fill="none" stroke="#c9a65c" strokeWidth="2.6" transform="rotate(-14)" />}
          <circle r={p.size} fill={`url(#ball-${p.fill})`} />
          {p.ring && <path d="M-17 0 A17 5 0 0 0 17 0" fill="none" stroke="#f0d592" strokeWidth="2.6" transform="rotate(-14)" />}
        </g>
      </g>
    </>
  );
}

// turns the arms of the orrery drawn in `ref`
export function useOrrery(ref) {
  useEffect(() => {
    // every arm is drawn twice, behind and in front of the column, and only the right one shows
    const arms = [...ref.current.querySelectorAll('[data-planet]')].map((el) => ({
      el,
      planet: planets[el.dataset.planet],
      front: el.dataset.side === 'front',
      lines: [...el.querySelectorAll('.arm')].map((line, i) => ({ line, y: Number(line.getAttribute('y1')) + (i ? 0.7 : 0) })),
      ball: el.querySelector('.planet'),
    }));
    const draw = (seconds) => arms.forEach(({ el, planet, front, lines, ball }) => {
      const { x, y } = place(planet, seconds);
      el.style.visibility = y >= 0 === front ? 'visible' : 'hidden';
      lines.forEach(({ line, y: base }) => {
        line.setAttribute('x2', x);
        line.setAttribute('y2', base + y);
      });
      ball.setAttribute('transform', `translate(${x} ${y})`);
    });
    draw(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame;
    let began;
    const tick = (now) => {
      began ??= now;
      draw((now - began) / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
}

export function SolarSystem() {
  const ref = useRef(null);
  useOrrery(ref);

  const arms = (side) => planets.map((p, i) => (
    <g key={p.name} data-planet={i} data-side={side} style={{ visibility: 'hidden' }}><Arm planet={p} level={i} /></g>
  ));
  return (
    <div className={box}>
      <Link href="/planetaria" aria-label="Planetaria" className="group block">
        <svg ref={ref} viewBox="-106 -68 212 188" className="block w-full overflow-visible" aria-hidden="true">
          <defs>
            {Object.entries(balls).map(([name, [light, mid, dark]]) => (
              <radialGradient key={name} id={`ball-${name}`} cx="0.35" cy="0.3" r="0.75">
                <stop offset="0" stopColor={light} /><stop offset="0.45" stopColor={mid} /><stop offset="1" stopColor={dark} />
              </radialGradient>
            ))}
            <linearGradient id="brass-rod"><stop offset="0" stopColor="#7a5520" /><stop offset="0.35" stopColor="#f6dd9c" /><stop offset="0.6" stopColor="#c79640" /><stop offset="1" stopColor="#6b4818" /></linearGradient>
            <linearGradient id="brass-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7e0a2" /><stop offset="0.5" stopColor="#cf9c43" /><stop offset="1" stopColor="#99702c" /></linearGradient>
            <linearGradient id="walnut"><stop offset="0" stopColor="#3c2113" /><stop offset="0.3" stopColor="#8d5836" /><stop offset="0.65" stopColor="#65391f" /><stop offset="1" stopColor="#2f190e" /></linearGradient>
            <radialGradient id="floor"><stop offset="0" stopColor="#322619" stopOpacity="0.5" /><stop offset="0.6" stopColor="#322619" stopOpacity="0.25" /><stop offset="1" stopColor="#322619" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse cy="110" rx="78" ry="13" fill="url(#floor)" />
          {/* base */}
          <path d="M-56 95 V104 A56 13 0 0 0 56 104 V95Z" fill="url(#walnut)" />
          <ellipse cy="95" rx="56" ry="13" fill="#99623d" />
          <ellipse cy="94" rx="43" ry="9" fill="#74452a" />
          {arms('back')}
          {/* column */}
          <path d="M-14 94 C-6 90 -4 86 -4 80 V-14 H4 V80 C4 86 6 90 14 94 A14 3.500 0 0 1 -14 94Z" fill="url(#brass-rod)" />
          <Gear x={-13} y={58} teeth={14} seconds={16} />
          <Gear x={24} y={58} teeth={8} seconds={(16 * 8) / 14} reverse offset={180 + 180 / 8} />
          <rect x="-7" y="-12" width="14" height="24" rx="2" fill="url(#brass-rod)" />
          <circle cy="-32" r="19" fill="url(#ball-sun)" />
          {arms('front')}
        </svg>
        <span className="block mt-[4cqw] text-center text-neutral-900 text-[9cqw] leading-none font-semibold group-hover:underline underline-offset-2">Planetaria</span>
      </Link>
      <style jsx global>{`
        @keyframes turn { to { transform: rotate(-360deg); } }
        @keyframes turn-back { to { transform: rotate(360deg); } }
        .turn { animation: turn linear infinite; }
        .turn-back { animation: turn-back linear infinite; }
        @media (prefers-reduced-motion: reduce) { .turn, .turn-back { animation-play-state: paused; } }
      `}</style>
    </div>
  );
}

// --- Bits & Bobs: a cookie tin with everything but cookies in it. Press it to open or close the lid.
export function CookieTin() {
  const [open, setOpen] = useState(false);
  return (
    <div className={`${box} relative`}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close the tin' : 'Open the tin'} className="absolute inset-0 rounded-[8cqw]" />
      <svg viewBox="0 0 200 172" className="relative block w-full overflow-visible pointer-events-none">
        <defs>
          <linearGradient id="tin"><stop offset="0" stopColor="#10294f" /><stop offset="0.2" stopColor="#3f74bb" /><stop offset="0.32" stopColor="#6b9bd8" /><stop offset="0.45" stopColor="#2c5c9f" /><stop offset="0.8" stopColor="#1d4379" /><stop offset="1" stopColor="#0d2243" /></linearGradient>
          <linearGradient id="tin-gold"><stop offset="0" stopColor="#80602a" /><stop offset="0.3" stopColor="#fbe9b6" /><stop offset="0.55" stopColor="#d2aa58" /><stop offset="1" stopColor="#6d4f1e" /></linearGradient>
          <linearGradient id="tin-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7aa8e0" /><stop offset="0.45" stopColor="#2f61a6" /><stop offset="1" stopColor="#1c4077" /></linearGradient>
          <linearGradient id="tin-inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c7a560" /><stop offset="1" stopColor="#4c3817" /></linearGradient>
          <radialGradient id="tin-floor"><stop offset="0" stopColor="#322619" stopOpacity="0.55" /><stop offset="0.65" stopColor="#322619" stopOpacity="0.3" /><stop offset="1" stopColor="#322619" stopOpacity="0" /></radialGradient>
          <radialGradient id="toy" cx="0.4" cy="0.25" r="0.8"><stop offset="0" stopColor="#c3d0e4" /><stop offset="0.6" stopColor="#8599ba" /><stop offset="1" stopColor="#5a6d8e" /></radialGradient>
          <linearGradient id="coin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#bfc4c9" /><stop offset="1" stopColor="#7f868d" /></linearGradient>
        </defs>
        <ellipse cx="102" cy="142" rx="112" ry="25" fill="url(#tin-floor)" />
        <ellipse cx="100" cy="50" rx="88" ry="26" fill="url(#tin-gold)" />
        <ellipse cx="100" cy="51" rx="84" ry="23.500" fill="url(#tin-inside)" />

        <g className="tin-move" style={{ transform: open ? 'none' : 'translateY(58px)', visibility: open ? 'visible' : 'hidden' }}>
          {/* record */}
          <g transform="translate(66 26)">
            <circle r="36" fill="#18181b" />
            {[31, 26, 21].map((r) => <circle key={r} r={r} fill="none" stroke="#45454c" strokeWidth="1" />)}
            <path d="M0 0 L-27 -24 A36 36 0 0 1 -16 -32Z" fill="#ffffff" opacity="0.16" />
            <circle r="13" fill="#e4632d" />
            <circle r="2.200" fill="#f4ead2" />
          </g>
          {/* book */}
          <g transform="translate(140 24) rotate(12)">
            <path d="M-19 -34 L-14 -38 H24 V30 H19Z" fill="#f3ead2" />
            <rect x="-19" y="-34" width="38" height="66" rx="1.500" fill="#2f7a5b" />
            <rect x="-19" y="-34" width="6" height="66" fill="#225943" />
            <rect x="-8" y="-24" width="21" height="11" fill="#f2d98f" />
          </g>
          {/* toy elephant, trunk up */}
          <g transform="translate(108 42)">
            <path d="M-13 -4 C-30 -2 -32 -16 -27 -25" fill="none" stroke="#8599ba" strokeWidth="7.500" strokeLinecap="round" />
            <ellipse cx="18" cy="12" rx="25" ry="21" fill="url(#toy)" />
            <circle cx="-5" cy="-3" r="15" fill="url(#toy)" />
            <ellipse cx="6" cy="-1" rx="9" ry="12.500" fill="#6d82a5" />
            <circle cx="-11" cy="-7" r="1.900" fill="#1b2433" />
          </g>
          {/* quarter */}
          <g transform="translate(46 56) rotate(-12)">
            <circle cx="1" cy="1.500" r="15" fill="#6b7178" />
            <circle r="15" fill="url(#coin)" />
            <circle r="12" fill="none" stroke="#8b9197" strokeWidth="0.900" />
            <text textAnchor="middle" y="4" fontSize="11" fontWeight="700" fill="#565b61">25¢</text>
          </g>
        </g>

        {/* front of the tin */}
        <path d="M12 50 A88 26 0 0 0 188 50 V128 A88 26 0 0 1 12 128Z" fill="url(#tin)" />
        <path d="M12 50 A88 26 0 0 0 188 50 V53.500 A88 26 0 0 1 12 53.500Z" fill="url(#tin-gold)" />
        <path d="M12 118 A88 26 0 0 0 188 118 V121 A88 26 0 0 1 12 121Z" fill="url(#tin-gold)" />
        <path id="tin-curve" d="M12 91 A88 26 0 0 0 188 91" fill="none" />
        <Link href="/bitsandbobs" className="pointer-events-auto hover:underline">
          <text textAnchor="middle" fontSize="25" fontWeight="700" fill="#f8e8bd" style={{ fontFamily: 'Literata, serif' }}>
            <textPath href="#tin-curve" startOffset="50%">Bits &amp; Bobs</textPath>
          </text>
        </Link>

        {/* lid */}
        <g className="tin-move" style={{ transform: open ? 'translate(207px, 74px) rotate(73deg)' : 'translate(100px, 40px)' }}>
          <path d="M-91 0 A91 27 0 0 0 91 0 V17 A91 27 0 0 1 -91 17Z" fill="url(#tin)" />
          <path d="M-91 14 A91 27 0 0 0 91 14 V17 A91 27 0 0 1 -91 17Z" fill="url(#tin-gold)" />
          <ellipse rx="91" ry="27" fill="url(#tin-gold)" />
          <ellipse rx="88.500" ry="25.500" fill="url(#tin-top)" />
          <ellipse rx="70" ry="19.500" fill="none" stroke="#f3dfa9" strokeWidth="1.600" />
          {Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2;
            return <ellipse key={i} cx={(Math.cos(a) * 79).toFixed(2)} cy={(Math.sin(a) * 22.5).toFixed(2)} rx="2.600" ry="1.300" fill="#f3dfa9" />;
          })}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform="scale(1 0.28)"><ellipse cy="-30" rx="10" ry="25" fill="#f3dfa9" transform={`rotate(${i * 45})`} /></g>
          ))}
          <ellipse rx="9" ry="2.600" fill="#c8372d" />
        </g>
      </svg>
      <style jsx global>{`
        .tin-move { transition: transform 0.5s cubic-bezier(0.3, 1.2, 0.5, 1), visibility 0.5s; }
        @media (prefers-reduced-motion: reduce) { .tin-move { transition: none; } }
      `}</style>
    </div>
  );
}

// --- Countdown: a tear-off calendar. Press the page to see the next date.
// Each one gives its date in a year, since Easter and Thanksgiving move around.
const on = (month, day) => (year) => new Date(year, month - 1, day);

// Western Easter, by the usual (Meeus/Jones/Butcher) formula.
function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// The fourth Thursday of November.
const thanksgiving = (year) => new Date(year, 10, 22 + ((11 - new Date(year, 10, 1).getDay()) % 7));

const dates = [
  [on(1, 1), "New Year's Day"],
  [on(2, 14), "Valentine's Day"],
  [easter, 'Easter'],
  [on(6, 21), 'summer'],
  [on(7, 4), 'the Fourth of July'],
  [on(10, 31), 'Halloween'],
  [thanksgiving, 'Thanksgiving'],
  [on(12, 25), 'Christmas'],
];

export function upcoming(today) {
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dates
    .map(([when, name]) => {
      let date = when(midnight.getFullYear());
      if (date < midnight) date = when(midnight.getFullYear() + 1);
      return { name, days: Math.round((date - midnight) / 86400000) };
    })
    .sort((a, b) => a.days - b.days);
}

export function Calendar() {
  const [events, setEvents] = useState(null);
  const [page, setPage] = useState(0);
  useEffect(() => setEvents(upcoming(new Date())), []);
  const event = events?.[page % events.length];
  return (
    <div className={box}>
      <div className={`bg-white rounded-[3cqw] ${shadow}`}>
        <div className="bg-[#c8372d] rounded-t-[3cqw] px-[6cqw] py-[5cqw] text-center leading-none">
          <Name app="countdown" className="text-white text-[12cqw] font-semibold">Countdown</Name>
        </div>
        <button onClick={() => setPage((p) => p + 1)} className="block w-full px-[5cqw] pt-[6cqw] pb-[7cqw] text-center text-neutral-900 border-t-[1.5cqw] border-dashed border-neutral-300">
          <span className="block text-[46cqw] leading-[0.9] font-bold tabular-nums">{event ? event.days : '\u00a0'}</span>
          <span className="block mt-[4cqw] text-[10.5cqw] leading-tight min-h-[2.5em]">
            {event ? <>{event.days === 1 ? 'day' : 'days'} until<br />{event.name}</> : null}
          </span>
        </button>
      </div>
    </div>
  );
}
