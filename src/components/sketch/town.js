import { Bebas_Neue, Nunito } from 'next/font/google';
import Link from 'next/link';
import { useState } from 'react';
import Links from '../links';
import Switcher from './switcher';
import { Calculator, Calendar, CookieTin, Corner, SolarSystem, useCurl } from './town-objects';

// for visitors whose device doesn't have Arial Rounded
const nunito = Nunito({ subsets: ['latin'], weight: '900' });
const marquee = Bebas_Neue({ subsets: ['latin'], weight: '400' });
const chunky = { fontFamily: `'Arial Rounded MT Bold', ${nunito.style.fontFamily}, sans-serif`, fontWeight: 700 };

// x, w: percent of the scene's width; bottom: percent of its height. mx, my, mw: all percent of the width, on a phone.
const Place = ({ x, bottom, w, mx, my, mw, z, children }) => (
  <section className="place" style={{ '--x': `${x}%`, '--b': `${100 - bottom}%`, '--w': `${w}%`, '--mx': `${mx}%`, '--my': `${my}vw`, '--mw': `${mw}%`, zIndex: z }}>
    {children}
  </section>
);

// part of a building, measured on that building's own drawing
const Spot = ({ of: [W, H], at: [x, y, w, h], className = '', children }) => (
  <div className={`absolute ${className}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: h ? `${(h / H) * 100}%` : undefined }}>
    {children}
  </div>
);


const Drawing = ({ size: [W, H], children }) => (
  <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>
);

// --- soft trees along the horizon
const crowns = (count, from, step, tall, wide) => Array.from({ length: count }, (_, i) => {
  const h = tall * (0.78 + ((i * 7) % 5) * 0.09);
  const w = wide * (0.85 + ((i * 3) % 4) * 0.1);
  return { x: from + i * step + ((i * 11) % 5) * 7, h, w };
});
const Crown = ({ x, h, w }) => (
  <path d={`M${x - w * 0.5} 300 C${x - w * 0.72} ${300 - h * 0.45} ${x - w * 0.5} ${300 - h} ${x} ${300 - h} C${x + w * 0.5} ${300 - h} ${x + w * 0.72} ${300 - h * 0.45} ${x + w * 0.5} 300Z`} />
);
const Trees = () => (
  <svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" className="trees" aria-hidden="true">
    <g fill="#b9dcc4">{crowns(30, -620, 98, 285, 130).map((t) => <Crown key={t.x} {...t} />)}</g>
    <g fill="#9fcf9f">{crowns(34, -640, 86, 200, 118).map((t) => <Crown key={t.x} {...t} />)}</g>
  </svg>
);

// --- the theater: videos play on the screen inside
const T = [540, 480];
// T H E A T E R, each bent from a single glass tube
const [t, h, e, a, r] = [
  'M-13 -34 H13 M0 -34 V-4',
  'M-12 -34 V-4 M12 -34 V-4 M-12 -19 H12',
  'M12 -34 H-11 V-4 H12 M-11 -19 H8',
  'M-14 -4 L0 -34 L14 -4 M-8.500 -14 H8.500',
  'M-12 -4 V-34 H2 C16 -34 16 -17 2 -17 H-12 M2 -17 L13 -4',
];
const neon = [t, h, e, a, t, e, r];
function Theater({ videos }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const video = videos[index];
  const turn = (by) => setIndex((i) => (i + by + videos.length) % videos.length);
  const arrow = (label, by, d) => (
    <button onClick={() => turn(by)} aria-label={label} className="w-[7.6cqw] h-[7.6cqw] rounded-full border-[0.8cqw] border-[#3d1420] bg-[#ffd25e] text-[#3d1420] flex items-center justify-center active:translate-y-px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="w-[60%]" aria-hidden="true"><path d={d} /></svg>
    </button>
  );
  const ink = '#3d1420';
  return (
    <>
      <Drawing size={T}>
        <ellipse cx="270" cy="462" rx="285" ry="20" fill="#2f5a35" opacity="0.28" />
        <g stroke={ink} strokeWidth="5">
          {/* art deco front: low wings stepping up to a tall lit tower */}
          <path d="M54 170 V58 H486 V170Z" fill="#cf5640" />
          <path d="M126 170 V30 H414 V170Z" fill="#e8674c" />
          <path d="M78 76 H92 V130 H78Z M448 76 H462 V130 H448Z" fill="#7e1b26" strokeWidth="4" />
          <path d="M46 50 H126 V62 H46Z M414 50 H494 V62 H414Z M118 22 H210 V34 H118Z M330 22 H422 V34 H330Z" fill="#ffd25e" />
          <path d="M200 124 V13 H220 V-4 H240 V-13 C246 -32 294 -32 300 -13 V-4 H320 V13 H340 V124Z" fill="#a8323a" />
          <path d="M214 68 V27 M228 68 V10 M326 68 V27 M312 68 V10" stroke="#ffd25e" strokeWidth="5" />
          <path d="M252 72 V-5 C254 -21 286 -21 288 -5 V72Z" fill="#ffd25e" />
          <path d="M263 72 V-1 C264 -9 276 -9 277 -1 V72Z" fill="#5a1626" strokeWidth="4" />
          <path d="M40 160 H500 L512 456 H28Z" fill="#c43f3a" />
        </g>
        {/* freestanding neon letters: a glow, a dark backing, the tube, then its bright core.
            Unlit by day; the `night` class on .town switches them on (see the styles below) */}
        <filter id="neon-glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
        {['glow', 'backing', 'tube', 'core'].map((part) => (
          <g key={part} className={`neon-${part}`} fill="none" stroke={ink} filter={part === 'glow' ? 'url(#neon-glow)' : undefined}>
            {neon.map((d, i) => {
              const x = 270 + (i - 3) * 45;
              return <path key={i} d={d} transform={`translate(${x} ${119 - 6 * (1 - ((x - 270) / 256) ** 2)})`} />;
            })}
          </g>
        ))}
        {/* inside */}
        <path d="M70 190 H470 V440 H70Z" fill="#2a0d18" stroke={ink} strokeWidth="5" />
        <path d="M112 392 L150 372 H390 L428 392 V440 H112Z" fill="#4b1724" />
        <g fill="#a82c35" stroke="#4d101b" strokeWidth="4">
          {[122, 182, 242, 302, 362].map((x) => <path key={x} d={`M${x} 440 V414 Q${x} 398 ${x + 16} 398 H${x + 40} Q${x + 56} 398 ${x + 56} 414 V440Z`} />)}
        </g>
        {/* pillars, step and marquee */}
        <g stroke={ink} strokeWidth="5">
          <path d="M44 186 H72 V446 H38Z M468 186 H496 L502 446 H468Z" fill="#f2b84b" />
          <path d="M22 440 H518 L528 464 H12Z" fill="#f0d9a8" />
          <path d="M14 124 Q270 112 526 124 V190 Q270 202 14 190Z" fill="#ffd25e" />
          <path d="M26 134 Q270 123 514 134 V180 Q270 191 26 180Z" fill="#fff8e3" strokeWidth="3" />
          {/* rails and panel seams, like a real letter board */}
          <path d={[0.2, 0.4, 0.6, 0.8].map((t) => `M28 ${134 + 46 * t} Q270 ${123 + 68 * t} 512 ${134 + 46 * t}`).join(' ')} fill="none" stroke="#ead9ae" strokeWidth="1.500" />
          <path d={[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => { const bend = 5.5 * (1 - (n * 49 / 244) ** 2); return `M${270 + n * 49} ${136 - bend} V${178 + bend}`; }).join(' ')} fill="none" stroke="#ead9ae" strokeWidth="1.500" />
        </g>
        {Array.from({ length: 22 }, (_, i) => {
          const x = 24 + i * 23.4;
          const bend = 10 * (1 - ((x - 270) / 256) ** 2);
          return <g key={i} fill="#fffbe0" stroke="#c98f1f" strokeWidth="1.500"><circle className={i % 2 ? 'bulb' : 'bulb late'} cx={x} cy={129 - bend * 0.55} r="3.800" /><circle className={i % 2 ? 'bulb late' : 'bulb'} cx={x} cy={185 + bend * 0.55} r="3.800" /></g>;
        })}
      </Drawing>
      <Spot of={T} at={[30, 132, 480, 50]} className="marquee-text flex items-center px-[10.4cqw] text-[#3d1420]">
        <p
          className={`${marquee.className} flex-1 min-w-0 text-center uppercase relative top-[0.057em] text-[3.2cqw] leading-[1.08] tracking-[0.04em] line-clamp-2 [text-wrap:balance]`}
          aria-live="polite"
        >
          {video.title}
        </p>
      </Spot>
      <Spot of={T} at={[122, 209, 296]} className="aspect-video bg-black overflow-hidden rounded-[0.8cqw] shadow-[0_0_5cqw_rgba(190,220,255,0.55)]">
        {playing ? (
          <iframe
            key={video.id}
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlaying(true)} aria-label={`Play ${video.title}`} className="group absolute inset-0 w-full h-full">
            <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" className="w-full h-full object-cover" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[7.5cqw] h-[7.5cqw] rounded-full bg-black/35 group-hover:bg-black/55 transition-colors text-white/90 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-[60%]" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
        )}
      </Spot>
      {/* curtains hang in front of the screen */}
      <div className="absolute inset-0 pointer-events-none">
        <Drawing size={T}>
          {[null, 'translate(540 0) scale(-1 1)'].map((flip) => (
            <g key={flip} transform={flip} fill="#d8433f" stroke="#7e1b26" strokeWidth="4">
              <g className="curtain"><path d="M74 196 H134 C133 270 128 330 104 376 C96 392 94 418 94 438 H74Z" />
              <path d="M88 200 C90 280 84 320 80 366 M104 200 C105 280 98 326 89 362 M120 200 C120 270 114 316 99 352" fill="none" /></g>
            </g>
          ))}
        </Drawing>
      </div>
      {/* arrows on either side of the seats */}
      <Spot of={T} at={[78, 396, 384, 42]} className="flex items-center justify-between">
        {arrow('Previous video', -1, 'M15 5l-7 7 7 7')}
        {arrow('Next video', 1, 'M9 5l7 7-7 7')}
      </Spot>
    </>
  );
}

// --- the library: a paper in each window
const L = [400, 420];
// the flag's shapes as it blows in the wind
const flag = [
  'M200 -36 C214 -45 230 -24 252 -29 C232 -15 214 -22 200 -11Z',
  'M200 -36 C214 -30 230 -42 254 -24 C234 -22 214 -5 200 -11Z',
  'M200 -36 C214 -36 230 -30 250 -19 C232 -12 214 -14 200 -11Z',
];
// centers of the three windows, exactly halfway between the columns
const bays = [92.67, 200, 307.33];
// Each paper is a page pinned to the wall: a picture from the project, its title, some text.
// The last two are the picture's size and the part of it to show (x, y, width, height).
const papers = [
  ['abitofclarification', 'A Bit of Clarification', 'Senior Thesis, 2026', ['A Bit of', 'Clarification'], [772, 615], [0, 48, 772, 549]],
  ['digitaltwins', 'Redefining Research Crowdsourcing with LLM-Powered Digital Twins', 'CHI Yokohama, 2025', ['Redefining', 'Research', 'Crowdsourcing'], [1600, 474], [424, 6, 658, 468]],
  ['roomofthoughts', 'Room of Thoughts: Exploring the Role of AI Assistants in 3D Space', 'Junior Independent Work, 2025', ['Room of', 'Thoughts'], [1200, 674], [172, 20, 880, 625]],
];
function Paper({ id, title, note, lines, size, crop }) {
  const [curl, handlers] = useCurl(12, 23);
  return (
    <a href={`/research/${id}`} {...handlers} aria-label={`${title}. ${note}`} className="block">
      <svg viewBox="0 0 76 130" className="block w-full overflow-visible" stroke="#352a45" strokeWidth="2.400" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M3 4 H79 V133 H3Z" fill="#a8703f" opacity="0.35" stroke="none" />
        <path d="M0 0 H76 V130 H0Z" fill="#fff8e3" />
        <svg x="0" y="0" width="76" height="54" viewBox={crop.join(' ')} preserveAspectRatio="xMidYMid slice">
          <image href={`/images/home/research-${id}.jpg`} width={size[0]} height={size[1]} />
        </svg>
        <path d="M0 54 H76" />
        <g fill="#352a45" stroke="none" textAnchor="middle" fontWeight="700" fontSize="8.600">
          {lines.map((line, i) => <text key={line} x="38" y={78.5 + (i - (lines.length - 1) / 2) * 10}>{line}</text>)}
          <text x="38" y="123" fontSize="7.800" fontWeight="500">{note.slice(-4)}</text>
        </g>
        <path d="M9 97 H67 M9 103.500 H67 M9 110 H50" stroke="#dccba3" strokeWidth="2.400" />
        <path d="M0 0 H76 V130 H0Z" fill="none" strokeWidth="3" />
        <g transform="translate(76 130)"><Corner curl={curl} /></g>
        <circle cx="38" cy="1" r="4" fill="#e8574a" strokeWidth="2.200" />
      </svg>
    </a>
  );
}
function Library() {
  const ink = '#352a45';
  return (
    <>
      <Drawing size={L}>
        <ellipse cx="200" cy="404" rx="215" ry="17" fill="#2f5a35" opacity="0.28" />
        <g stroke={ink} strokeWidth="5">
          {/* flag, dome and the round base it sits on */}
          <g transform="translate(0 -17)">
            <path d={flag[0]} fill="#e77500" className="flag-still" />
            <path d={flag[0]} fill="#e77500" className="flag-waving">
              <animate attributeName="d" values={[...flag, flag[0]].join(';')} dur="1.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.33;0.67;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1" />
            </path>
            <path d="M200 4 V-38" />
          </g>
          <path d="M142 34 C142 2 166 -13 200 -13 C234 -13 258 2 258 34Z" fill="#5fb0a5" />
          <path d="M191 -13 Q200 -24 209 -13Z" fill="#fff4da" strokeWidth="4" />
          <path d="M138 38 H262 V100 H138Z" fill="#f3dfb4" />
          {[158, 242].map((x) => <path key={x} d={`M${x - 7} 64 V54 Q${x} 44 ${x + 7} 54 V64Z`} fill="#ffd97a" strokeWidth="3.500" />)}
          <path d="M131 30 H269 V41 H131Z" fill="#fff4da" />
          <path d="M34 160 H366 V372 H34Z" fill="#cdb68c" />
          {bays.map((x) => <path key={x} d={`M${x - 48} 358 V194 Q${x - 48} 172 ${x} 172 Q${x + 48} 172 ${x + 48} 194 V358Z`} fill="#ffdf8f" />)}
        </g>
        {/* shelves of books behind the papers */}
        {bays.map((x) => ['#c8503f', '#3f7fb0', '#5a9a5c', '#8a5aa8', '#d99a3a', '#c8503f', '#3f7fb0'].map((c, i) => (
          <rect key={`${x}${i}`} x={x - 36.4 + i * 10.6} y={184 + ((i * 5) % 9)} width="9" height={22 - ((i * 5) % 9)} fill={c} stroke={ink} strokeWidth="1.500" />
        )))}
        <g stroke={ink} strokeWidth="5">
          {[30, 137.33, 244.67, 352].map((x) => (
            <g key={x} fill="#fff4da">
              <path d={`M${x - 1} 166 H${x + 19} L${x + 17} 360 H${x + 1}Z`} />
              <path d={`M${x + 6} 180 V350 M${x + 12} 180 V350`} stroke="#d8c49b" strokeWidth="3" />
              <path d={`M${x - 6} 160 H${x + 24} V172 H${x - 6}Z M${x - 6} 356 H${x + 24} V368 H${x - 6}Z`} />
            </g>
          ))}
          <path d="M14 122 H386 V162 H14Z" fill="#fff4da" />
          {/* temple front with an open book carved in it */}
          <path d="M4 122 L200 57 L396 122Z" fill="#fff4da" />
          <path d="M56 113 L200 68 L344 113Z" fill="#dcc08a" strokeWidth="4" />
          <path d="M200 86 Q186 78 171 83 V104 Q186 99 200 106 Q214 99 229 104 V83 Q214 78 200 86Z M200 86 V105" fill="#fff8e6" strokeWidth="4" />
          <path d="M18 368 H382 V382 H18Z M8 382 H392 V396 H8Z M-4 396 H404 V410 H-4Z" fill="#f3e3bf" />
        </g>
        <text x="200.500" y="151.700" textAnchor="middle" fontSize="27" letterSpacing="1" fill={ink} style={chunky}>RESEARCH LIBRARY</text>
      </Drawing>
      {papers.map(([id, title, note, lines, size, crop], i) => (
        <Spot key={id} of={L} at={[bays[i] - 38, 218, 76]}>
          <Paper id={id} title={title} note={note} lines={lines} size={size} crop={crop} />
        </Spot>
      ))}
    </>
  );
}

// --- the shop: the apps, for looking at
const P = [480, 420];
const goods = [
  ['omega', 'Omega', Calculator, '62%'],
  ['planetaria', 'Planetaria', SolarSystem, '92%'],
  ['bitsandbobs', 'Bits & Bobs', CookieTin, '82%'],
  ['countdown', 'Countdown', Calendar, '66%'],
];
const roof = 'M240 -32 L488 128 H-8Z';
function Shop() {
  const ink = '#3b2416';
  return (
    <>
      <Drawing size={P}>
        <ellipse cx="240" cy="402" rx="255" ry="19" fill="#2f5a35" opacity="0.28" />
        <g stroke={ink} strokeWidth="5">
          {[0, 1, 2, 3].map((i) => <circle key={i} className="smoke" cx="392" cy="-8" r="13" fill="#ffffff" stroke="none" style={{ animationDelay: `${i * -1.5}s` }} />)}
          <path d="M376 70 V6 H408 V90" fill="#b5654a" /><path d="M370 -4 H414 V11 H370Z" fill="#cf7d5d" />
          {/* log walls */}
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <rect x={i % 2 ? 12 : 18} y={113 + i * 25.8} width={i % 2 ? 456 : 444} height="25.8" rx="12" fill={i % 2 ? '#b5783f' : '#c4874c'} />
              <path d={`M${i % 2 ? 19 : 25} ${126 + i * 25.8} h8 M446 ${126 + i * 25.8} h8`} stroke="#8a5429" strokeWidth="3.500" />
            </g>
          ))}
          {/* slanted roof: straight planks between two big beams */}
          <clipPath id="roof"><path d={roof} /></clipPath>
          <g clipPath="url(#roof)">
            {[-74, -46, -18, 10, 38, 66, 94].map((y, i) => (
              <g key={y}>
                <path d={`M-20 ${y} H500 V${y + 34} H-20Z`} fill={i % 2 ? '#99602f' : '#8a5429'} strokeWidth="4" />
                <path d={`M${150 - i * 14} ${y + 14} h46 M${300 + i * 12} ${y + 17} h40`} stroke="#6f4120" strokeWidth="3" />
              </g>
            ))}
          </g>
          <path d="M240 -48 V-15 L2 137 L-16 115Z" fill="#cf9354" />
          <path d="M240 -48 V-15 L478 137 L496 115Z" fill="#cf9354" />
          <path d="M214 -15 L24 106 M266 -15 L456 106" stroke="#a86b3a" strokeWidth="3" />
          <circle cx="240" cy="51" r="23" fill="#fff4da" />
          <circle cx="240" cy="51" r="15" fill="#ffd97a" strokeWidth="4" />
          <path d="M240 36 V66 M225 51 H255" strokeWidth="4" />
          <path d="M40 172 H440 V372 H40Z" fill="#f6d79c" />
          <path d="M90 172 V344 M140 172 V344 M190 172 V344 M240 172 V344 M290 172 V344 M340 172 V344 M390 172 V344" stroke="#dfb673" strokeWidth="3" />
          <path d="M40 344 H440 V372 H40Z" fill="#a86b3a" />
          <path d="M29 372 H451 V389 H29Z" fill="#d79a5a" />
          <path d="M62 381 H152 M196 380 H276 M320 381 H410" stroke="#a86b3a" strokeWidth="3" />
        </g>
        {[[26, 1], [454, 1]].map(([x, size]) => (
          <g key={x} transform={`translate(${x} 402) scale(${size})`} stroke={ink} strokeWidth="5">
            <path d="M-34 0 C-46 -20 -28 -36 -16 -30 C-10 -48 16 -46 18 -30 C34 -34 44 -14 34 0Z" fill="#5a9a5c" />
            {[[-20, -14, '#ff9db0'], [2, -26, '#fff4da'], [20, -12, '#ffd25e']].map(([a, b, c]) => <circle key={a} cx={a} cy={b} r="6" fill={c} strokeWidth="3" />)}
          </g>
        ))}
      </Drawing>
      {/* hanging wooden signs, the links to each app; the awning hangs in front of their ropes */}
      <svg viewBox={`0 0 ${P[0]} ${P[1]}`} className="absolute inset-0 w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round">
        <clipPath id="icon"><rect x="-14" y="-20" width="28" height="28" rx="6.800" /></clipPath>
        {goods.map(([id, name], i) => (
          <g key={id} transform={`translate(${90 + i * 100} 231) scale(1.18)`}>
            <Link href={`/${id}`} aria-label={name} className="sign">
              <path d="M-24 -58 V-20 M24 -58 V-20" stroke="#6b4a2c" strokeWidth="2.500" />
              <path d="M-34 -24 Q-17 -27 0 -25 Q18 -23 34 -25 Q36 -9 34 1 Q33 15 35 25 Q15 27 0 25 Q-17 24 -34 26 Q-36 9 -34 0 Q-33 -13 -34 -24Z" fill={['#c68a50', '#bd8049', '#cc9259', '#c0844c'][i]} stroke="#4a2f1b" strokeWidth="3.500" />
              <path d="M-31 -14 Q-22 -17 -17 -15 M17 -15 T31 -15 M-31 -4 Q-24 -1 -17 -3 M17 -4 T31 -3 M-31 6 Q-24 3 -17 6 M17 5 T31 6" fill="none" stroke="#99602f" strokeWidth="1.600" />
              <circle cx="-29" cy="-20" r="1.800" fill="#4a2f1b" /><circle cx="29" cy="-20" r="1.800" fill="#4a2f1b" />
              <rect x="-14" y="-20" width="28" height="28" rx="6.800" fill="none" stroke="#4a2f1b" strokeWidth="3.600" />
              <image href={`/images/home/icon-${id}.png`} x="-14" y="-20" width="28" height="28" clipPath="url(#icon)" className="saturate-[0.85]" />
              <text y="20.500" textAnchor="middle" fontSize="10" fill="#3b2416" style={chunky}>{name}</text>
            </Link>
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 pointer-events-none"><Drawing size={P}>
        {/* awning */}
        <g stroke={ink} strokeWidth="4">
          {Array.from({ length: 9 }, (_, i) => {
            const a = 28 + i * 47.1;
            const b = 12 + i * 50.7;
            return <path key={i} d={`M${a} 142 H${a + 47.1} L${b + 50.7} 178 Q${b + 50.7} 196 ${b + 25.3} 196 Q${b} 196 ${b} 178Z`} fill={i % 2 ? '#fff4da' : '#e8674c'} />;
          })}
          <path d="M62 95 Q150 86 240 87 Q330 85 418 94 Q413 117 418 141 Q330 147 240 146 Q150 148 62 140 Q67 117 62 95Z" fill="#a4683a" strokeWidth="5" />
          <path d="M72 106 Q160 97 250 99 T408 105 M72 130 Q150 136 240 134 T408 130" fill="none" stroke="#845027" strokeWidth="2.500" />
        </g>
        <text x="242" y="130" textAnchor="middle" fontSize="38" letterSpacing="4" fill="#fff3cf" stroke={ink} strokeWidth="6" paintOrder="stroke" style={chunky}>APP STORE</text>
      </Drawing></div>
      <Spot of={P} at={[40, 202, 400, 160]} className="goods grid grid-cols-4">
        {goods.map(([id, name, Item, width]) => (
          <div key={id} className="h-full flex flex-col items-center justify-end">
            <div className="relative" style={{ width }}>
              <span className={`absolute ${id === 'planetaria' ? 'inset-x-[14%]' : '-inset-x-[6%]'} -bottom-[0.8cqw] h-[2cqw] rounded-[50%] bg-[#5a3418]/50`} />
              <div className="relative"><Item /></div>
            </div>
          </div>
        ))}
      </Spot>
    </>
  );
}

// --- the cable car carries my links
const C = [380, 210];
function CableCar() {
  const ink = '#35161a';
  return (
    <>
      <Drawing size={C}>
        <ellipse cx="190" cy="198" rx="190" ry="12" fill="#2f5a35" opacity="0.32" />
        <g stroke={ink} strokeWidth="5">
          {[92, 288].map((x) => <g key={x}><circle cx={x} cy="184" r="19" fill="#4b4b55" /><circle cx={x} cy="184" r="7" fill="#b9b9c4" strokeWidth="3" /></g>)}
          <path d="M34 44 H346 V120 H34Z" fill="#ffe7ad" />
          <path d="M34 44 V170 M112 44 V120 M190 44 V120 M268 44 V120 M346 44 V170" stroke="#7a3f26" strokeWidth="9" />
          <path d="M20 118 H360 L352 176 H28Z" fill="#a8323a" />
          <path d="M14 168 H366 V180 H14Z" fill="#e2b04a" />
          <path d="M8 46 Q14 22 56 20 L74 6 H306 L324 20 Q366 22 372 46Z" fill="#3f6b58" />
          <path d="M46 126 H334 V163 H46Z" fill="#fff4da" strokeWidth="4" />
        </g>
        <circle cx="14" cy="146" r="8" fill="#fff3b8" stroke={ink} strokeWidth="4" />
        <path d="M76 60 H304 V104 H76Z" fill="#fff4da" stroke={ink} strokeWidth="4" />
        <text x="190" y="91" textAnchor="middle" fontSize="26" fill="#7a2329" style={chunky}>WRITE TO ME</text>
      </Drawing>
      <Spot of={C} at={[50, 128, 280, 33]} className="car-links flex items-center justify-center"><Links gap="gap-x-[3.6cqw]" /></Spot>
    </>
  );
}

// night is off for now; pass it to light the theater's neon sign
export default function Town({ videos, night = false }) {
  return (
    <main className={`town font-literata ${night ? 'night' : ''}`}>
      <Switcher current="town" />
      <Trees />
      <header className="intro text-center text-[#2b3a55] px-6">
        <h1 className="uppercase whitespace-nowrap text-[1.3rem] md:text-[4.6vmin] leading-none tracking-[0.24em] md:tracking-[0.42em] -mr-[0.24em] md:-mr-[0.42em]" style={chunky}>Joe Rupertus</h1>
        <Link href="/" className="inline-block mt-4 md:mt-3 text-sm underline underline-offset-4">Just want the plain version?</Link>
      </header>
      <div className="scene">
        <Place x={3.7} bottom={77} w={34} mx={3} my={11} mw={94} z={1}><Shop /></Place>
        <Place x={32.6} bottom={81} w={33} mx={8} my={100} mw={84} z={3}><Library /></Place>
        <Place x={59.5} bottom={77} w={37} mx={3} my={199} mw={94} z={2}><Theater videos={videos} /></Place>
        <Place x={41.1} bottom={97} w={16} mx={22} my={281} mw={56} z={4}><CableCar /></Place>
      </div>
      <style jsx global>{`
        .town { position: relative; overflow: hidden; background: linear-gradient(#a9dcf3, #dff2f5 170px, #a5d687 170px, #8cc872); user-select: none; }
        .intro { position: relative; padding-top: 26px; }
        .scene { position: relative; width: 100%; height: 338vw; margin-top: 6px; }
        .place { position: absolute; left: var(--mx); top: var(--my); width: var(--mw); container-type: inline-size; pointer-events: none; }
        .place a, .place button, .place iframe, .place .thing { pointer-events: auto; }
        .trees { position: absolute; left: 0; top: 52px; width: 100%; height: 120px; overflow: visible; }
        .car-links svg { width: 6.4cqw; height: 6.4cqw; }
        .sign { transform-origin: 0 -58px; }
        .sign:hover, .sign:focus-visible { animation: wiggle 0.9s ease-in-out; }
        @keyframes wiggle { 15% { transform: rotate(4deg); } 35% { transform: rotate(-3deg); } 55% { transform: rotate(2deg); } 75% { transform: rotate(-1deg); } }
        .bulb { animation: bulb 1.6s steps(1) infinite; }
        .late { animation-delay: -0.8s; }
        @keyframes bulb { 50% { fill: #f0b53a; } }
        .flag-still { display: none; }
        .neon-glow { stroke: #5dffb0; stroke-width: 20px; opacity: 0; }
        .neon-backing { stroke-width: 15px; }
        .neon-tube { stroke: #fff3cf; stroke-width: 8.5px; }
        .neon-core { stroke: #e2fff0; stroke-width: 2.6px; opacity: 0; }
        .night .neon-glow { opacity: 0.75; }
        .night .neon-tube { stroke: #2fe08c; }
        .night .neon-core { opacity: 1; }
        .neon-glow, .neon-tube, .neon-core { transition: opacity 0.4s, stroke 0.4s; }
        .smoke { transform-box: fill-box; transform-origin: center; opacity: 0; animation: smoke 6s linear infinite; }
        @keyframes smoke {
          0% { transform: translate(0, 10px) scale(0.5); opacity: 0; }
          15% { opacity: 0.85; }
          100% { transform: translate(38px, -110px) scale(1.9); opacity: 0; }
        }
        .curtain { transform-origin: 74px 196px; animation: curtain 5s ease-in-out infinite alternate; }
        @keyframes curtain { to { transform: scaleX(1.04); } }
        @media (prefers-reduced-motion: reduce) {
          .bulb, .smoke, .curtain, .sign:hover, .sign:focus-visible { animation: none; }
          .flag-still { display: inline; }
          .flag-waving { display: none; }
        }
        @media (min-width: 768px) {
          .town { height: 100vh; min-height: 420px; background: linear-gradient(#a9dcf3, #dff2f5 57%, #a5d687 57%, #8cc872); display: flex; align-items: center; justify-content: center; }
          .intro { position: absolute; left: 0; right: 0; top: 0; padding-top: 4vh; z-index: 10; }
          .scene { flex: none; margin-top: 0; width: min(100vw, 177.78vh); height: auto; aspect-ratio: 16 / 9; }
          .trees { top: auto; bottom: 42.8%; height: 30vh; }
          .place { left: var(--x); top: auto; bottom: var(--b); width: var(--w); }
        }
      `}</style>
    </main>
  );
}
