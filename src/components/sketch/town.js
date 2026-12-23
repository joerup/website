import { Bebas_Neue } from 'next/font/google';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Clock from './clock';
import DateDisplay from './date-display';
import StringLights from './string-lights';
import { Garland, Wreath } from './wreaths';
import { festive } from './christmas-tree';
import CloudName from './cloud-name';
import Balloons from './balloons';
import Board from './board';
import Bunting from './bunting';
import Bush from './bush';
import Cobbles from './cobbles';
import Sky, { useDay } from './day';
import { chunky, soft } from './fonts';
import Fanlight from './fanlight';
import Fireworks from './fireworks';
import Flickering, { TheaterWebs } from './haunted';
import Flag from './flag';
import Fountain from './fountain';
import useGlide, { useBeforeDrawing } from './glide';
import SoftLight from './glow';
import Ground from './ground';
import Grove, { Treeline } from './grove';
import StreetLamps from './lamps';
import Mountains, { close } from './mountains';
import NorthernLights from './northern-lights';
import Planes from './planes';
import Marquee from './marquee';
import List from '../list';
import PageInfo from '../page-info';
import Views from '../views';
import LittleTrain from './little-train';
import Popup, { opens } from './popup';
import Pumpkins from './pumpkins';
import useCalendar from './season-calendar';
import { groundStyle, SeasonProvider, useSeason } from './seasons';
import SkyLife, { FarSky } from './sky-life';
import SnowCap from './snow-cap';
import Train from './train';
import { Calculator, Calendar, CookieTin, Corner, SolarSystem, useCurl } from './town-objects';

const marquee = Bebas_Neue({ subsets: ['latin'], weight: '400' });

// near: how much closer than the App Store and theater it seems as you scroll (further away if negative).
// x, w: percent of the scene's width; bottom: percent of its height. phone: where it goes instead on a phone, or false if it isn't there.
// decor: on a phone it's too small to press, so it's only a picture there (see useDecor).
const Place = ({ x, bottom, w, phone, z, near = 0, decor, children }) => (
  <section
    className={`place ${phone === false ? 'hidden md:block' : ''} ${decor ? 'decor' : ''}`}
    data-near={near || undefined}
    style={{ '--near': `${near}vh`, '--x': `${x}%`, '--b': `${100 - bottom}%`, '--w': `${w}%`, '--z': z, ...(phone && { '--mx': `${phone.x}%`, '--mb': `${100 - phone.bottom}%`, '--mw': `${phone.w}%` }) }}
  >
    {children}
  </section>
);

// part of a building, measured on that building's own drawing
const Spot = ({ of: [W, H], at: [x, y, w, h], className = '', children }) => (
  <div className={`absolute ${className}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: h ? `${(h / H) * 100}%` : undefined }}>
    {children}
  </div>
);

// One layer of a building, darkened at night unless it's lit. Layers after the first go over it.
const Drawing = ({ size: [W, H], left = 0, lit = false, light = lit ? '' : 'dims', over = false, children }) => (
  <svg viewBox={`${left} 0 ${W} ${H}`} className={`block w-full overflow-visible ${light} ${over ? 'absolute inset-0' : ''}`} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>
);

// warm light around something at night: its center and how far the light reaches
const Glow = ({ id, at: [cx, cy, rx, ry = rx], strength }) => (
  <>
    <SoftLight id={id} strength={strength} />
    <ellipse className="glow" cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} />
  </>
);

// --- the theater: videos play on the screen inside
// (drawn around x = 270, so its left edge is at 26)
const T = [488, 422];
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
  const { haunted } = useSeason();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [turned, setTurned] = useState(false);
  const video = videos[index];
  const turn = (by) => {
    setTurned(true);
    setIndex((i) => (i + by + videos.length) % videos.length);
  };
  // the next pictures either way, so that they're ready in time
  useEffect(() => {
    [1, videos.length - 1].forEach((by) => { new Image().src = `https://i.ytimg.com/vi/${videos[(index + by) % videos.length].id}/mqdefault.jpg`; });
  }, [index, videos]);
  const arrow = (label, by, d) => (
    <button onClick={() => turn(by)} aria-label={label} className="signlit hidden md:flex w-[8.2cqw] h-[8.2cqw] rounded-full border-[0.8cqw] border-[#3d1420] bg-[#ffd25e] text-[#3d1420] items-center justify-center active:translate-y-px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="w-[60%]" aria-hidden="true"><path d={d} /></svg>
    </button>
  );
  const ink = '#3d1420';
  return (
    <>
      <Drawing size={T} left={26}>
        <ellipse className="shadow-day" cx="270" cy="404" rx="258" ry="20" fill="var(--shadow)" opacity="0.28" />
        <g stroke={ink} strokeWidth="5">
          {/* art deco front: low wings stepping up to a tall lit tower */}
          <path d="M80 170 V58 H460 V170Z" fill="#cf5640" />
          <path d="M138 170 V30 H402 V170Z" fill="#e8674c" />
          <path d="M101 76 H115 V130 H101Z M425 76 H439 V130 H425Z" fill="#7e1b26" strokeWidth="4" />
          <path d="M72 50 H138 V62 H72Z M402 50 H468 V62 H402Z M130 22 H210 V34 H130Z M330 22 H410 V34 H330Z" fill="#ffd25e" />
          {[[72, 138, 50], [402, 468, 50], [130, 210, 22], [330, 410, 22]].map(([from, to, y]) => <SnowCap key={from} on={[[from, y], [to, y]]} deep={8} line={3.5} ink={ink} />)}
          <path d="M62 160 H478 L488 398 H52Z" fill="#c43f3a" />
          <path d="M200 124 V-14 H220 V-38 H240 V-53 C246 -72 294 -72 300 -53 V-38 H320 V-14 H340 V124Z" fill="#a8323a" />
          <SnowCap on={[[242, -57], [248, -62], [258, -66.5], [270, -67.5], [282, -66.5], [292, -62], [298, -57]]} deep={8} line={3.5} ink={ink} />
        </g>
      </Drawing>
      <Drawing size={T} left={26} lit over>
        <Glow id="theater-glow" at={[270, 408, 350, 52]} strength={0.24} />
        <Glow id="tower-light" at={[270, 10, 130, 140]} strength={0.3} />
        <g stroke={ink} strokeWidth="5">
          <path d="M214 68 V2 M228 68 V-20 M326 68 V2 M312 68 V-20" stroke="#ffd25e" strokeWidth="5" />
          <path d="M252 126 V-43 C254 -59 286 -59 288 -43 V126Z" fill="#ffd25e" />
          <path d="M263 126 V-39 C264 -47 276 -47 277 -39 V126Z" fill="#5a1626" strokeWidth="4" />
        </g>
        {haunted && <TheaterWebs ink={ink} />}
        {/* freestanding neon letters: a glow, a dark backing, the tube, then its bright core.
            Unlit by day; useDay puts the `night` class on .town after sunset, which switches them on */}
        <filter id="neon-glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
        {['glow', 'backing', 'tube', 'core'].map((part) => (
          <g key={part} className={`neon-${part}`} fill="none" stroke={ink} filter={part === 'glow' ? 'url(#neon-glow)' : undefined}>
            {neon.map((d, i) => {
              const x = 270 + (i - 3) * 45;
              return <path key={i} d={d} transform={`translate(${x} ${119 - 6 * (1 - ((x - 270) / 230) ** 2)})`} />;
            })}
          </g>
        ))}
      </Drawing>
      <Drawing size={T} left={26} over>
        {/* inside */}
        <path d="M92 190 H448 V382 H92Z" fill="#2a0d18" stroke={ink} strokeWidth="5" />
        <path d="M126 374 L160 364 H380 L414 374 V382 H126Z" fill="#4b1724" />
        {/* pillars, step and marquee */}
        <g stroke={ink} strokeWidth="5">
          <path d="M66 186 H94 V388 H60Z M446 186 H474 L480 388 H446Z" fill="#f2b84b" />
          <path d="M46 382 H494 L502 406 H38Z" fill="#f0d9a8" />
        </g>
      </Drawing>
      <Drawing size={T} left={26} lit over>
        <g stroke={ink} strokeWidth="5">
          <path d="M40 124 Q270 112 500 124 V190 Q270 202 40 190Z" fill="#ffd25e" />
          <path d="M52 134 Q270 123 488 134 V180 Q270 191 52 180Z" fill="#fff8e3" strokeWidth="3" />
          {/* rails and panel seams, like a real letter board */}
          <path d={[0.2, 0.4, 0.6, 0.8].map((t) => `M54 ${134 + 46 * t} Q270 ${123 + 68 * t} 486 ${134 + 46 * t}`).join(' ')} fill="none" stroke="#ead9ae" strokeWidth="1.500" />
          <path d={[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => { const bend = 5.5 * (1 - (n / 5) ** 2); return `M${270 + n * 43.6} ${136 - bend} V${178 + bend}`; }).join(' ')} fill="none" stroke="#ead9ae" strokeWidth="1.500" />
        </g>
        {Array.from({ length: 20 }, (_, i) => {
          const x = 50 + i * (440 / 19);
          const bend = 10 * (1 - ((x - 270) / 230) ** 2);
          return <g key={i} fill="#fffbe0" stroke="#c98f1f" strokeWidth="1.500"><circle className={i % 2 ? 'bulb' : 'bulb late'} cx={x} cy={129 - bend * 0.55} r="3.800" /><circle className={i % 2 ? 'bulb late' : 'bulb'} cx={x} cy={185 + bend * 0.55} r="3.800" /></g>;
        })}
      </Drawing>
      <Spot of={T} at={[28, 132, 432, 50]} className="marquee-text flex items-center px-[5.7cqw] text-[#3d1420]">
        <Marquee title={video.title} className={`${marquee.className} flex-1 min-w-0 text-center uppercase relative top-[0.057em] text-[3.54cqw] leading-[1.08] tracking-[0.04em] line-clamp-2 [text-wrap:balance]`} />
      </Spot>
      <Spot of={T} at={[106, 202, 276]} className="aspect-video bg-black overflow-hidden rounded-[0.8cqw] shadow-[0_0_5cqw_rgba(190,220,255,0.55)]">
        {playing ? (
          <iframe
            key={video.id}
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0&controls=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlaying(true)} aria-label={`Play ${video.title}`} className="group absolute inset-0 w-full h-full">
            <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} key={video.id} alt="" className={`w-full h-full object-cover ${turned ? 'picture' : ''}`} />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[8cqw] h-[8cqw] rounded-full bg-black/35 group-hover:bg-black/55 transition-colors text-white/90 hidden md:flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-[60%]" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
        )}
      </Spot>
      {/* the front row and the curtains are in front of the screen */}
      <div className="absolute inset-0 pointer-events-none">
        <Drawing size={T} left={26}>
          {/* the seats sink out of the way of the player's controls */}
          <clipPath id="front-row"><path d="M92 300 H448 V379.500 H92Z" /></clipPath>
          <g clipPath="url(#front-row)">
            <g fill="#a82c35" stroke="#4d101b" strokeWidth="4" className="transition-transform duration-500" style={{ transform: playing ? 'translateY(11px)' : 'none' }}>
              {[137, 191, 245, 299, 353].map((x) => <path key={x} d={`M${x} 400 V368 Q${x} 354 ${x + 16} 354 H${x + 34} Q${x + 50} 354 ${x + 50} 368 V400Z`} />)}
            </g>
          </g>
          {[null, 'translate(540 0) scale(-1 1)'].map((flip) => (
            <g key={flip} transform={flip} fill="#d8433f" stroke="#7e1b26" strokeWidth="4">
              <g transform="translate(31.1 47) scale(0.85 0.76)"><g className="curtain"><path d="M74 196 H134 C133 270 128 330 104 376 C96 392 94 418 94 438 H74Z" />
              <path d="M88 200 C90 280 84 320 80 366 M104 200 C105 280 98 326 89 362 M120 200 C120 270 114 316 99 352" fill="none" /></g></g>
            </g>
          ))}
        </Drawing>
      </div>
      {/* the arrows peek out from behind the bushes, far enough in to clear the library and the street lamps */}
      <Spot of={T} at={[63, 337, 40]}>{arrow('Previous video', -1, 'M15 5l-7 7 7 7')}</Spot>
      <Spot of={T} at={[385, 337, 40]}>{arrow('Next video', 1, 'M9 5l7 7-7 7')}</Spot>
      <div className="absolute inset-0 pointer-events-none">
        <Drawing size={T} left={26}>
          <Bush x={109} y={412} />
          <Bush x={431} y={412} />
        </Drawing>
        <Pumpkins box={`26 0 ${T.join(' ')}`} at={[[156, 417, 0.85], [386, 416, 0.72, 'plain'], [476, 418, 0.8]]} />
      </div>
    </>
  );
}

// --- the library: a paper in each window
const L = [400, 420];
// centers of the three windows, exactly halfway between the columns
const bays = [92.67, 200, 307.33];
const columns = [30, 137.33, 244.67, 352];
// Each paper is a page pinned to the wall: a picture from the project, its title, some text.
// The last two are the picture's size and the part of it to show (x, y, width, height).
const papers = [
  ['abitofclarification', 'A Bit of Clarification', 'Senior Thesis, 2026', ['A Bit of', 'Clarification'], [772, 615], [0, 48, 772, 549]],
  ['digitaltwins', 'Redefining Research Crowdsourcing with LLM-Powered Digital Twins', 'CHI Yokohama, 2025', ['Redefining', 'Research', 'Crowdsourcing'], [1600, 474], [424, 6, 658, 468]],
  ['roomofthoughts', 'Room of Thoughts: Exploring the Role of AI Assistants in 3D Space', 'Junior Independent Work, 2025', ['Room of', 'Thoughts'], [1200, 674], [172, 20, 880, 625]],
];
function Paper({ id, title, note, lines, size, crop, show }) {
  const [curl, handlers] = useCurl(12, 23);
  return (
    <a href={`/research/${id}`} onClick={opens(show, { kind: 'paper', id, name: title })} {...handlers} aria-label={`${title}. ${note}`} className="block">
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
function Library({ time, show }) {
  const ink = '#352a45';
  const { flag, bunting, festive: merry, pumpkins } = useSeason();
  const american = flag === 'american';
  return (
    <>
      <Drawing size={L}>
        <ellipse className="shadow-day" cx="200" cy="404" rx="215" ry="17" fill="var(--shadow)" opacity="0.28" />
        <g stroke={ink} strokeWidth="5">
          {/* a wide copper roof, curved at both ends */}
          <path d="M20 112 A76 70 0 0 1 96 42 H304 A76 70 0 0 1 380 112Z" fill="#5fb0a5" />
          <path d="M46 108 A50 66 0 0 1 96 42 M73 108 A23 66 0 0 1 96 42 M354 108 A50 66 0 0 0 304 42 M327 108 A23 66 0 0 0 304 42" fill="none" stroke="#468f86" strokeWidth="3.500" />
          <path d="M84 33 H316 V44 H84Z" fill="#7cc4b8" />
          <SnowCap on={[[84, 33], [316, 33]]} deep={8} line={3.5} ink={ink} />
        </g>
      </Drawing>
      {/* the flag, on top of the clock's arch. The stars and stripes fly a little higher, and are lit at night */}
      <Drawing size={L} light={american ? 'flaglit' : 'dims'} over>
        {american && <Glow id="flag-glow" at={[219, -62, 62, 52]} strength={0.42} />}
        <g transform="translate(200 -39) scale(0.75) translate(-200 0)" stroke={ink} strokeWidth="5">
          <g transform={american ? 'translate(0 -5.500)' : undefined}><Flag /></g>
          <path d={`M200 6 V${american ? -43.5 : -38}`} />
        </g>
      </Drawing>
      <Drawing size={L} lit over>
        <Glow id="library-glow" at={[200, 412, 310, 54]} strength={0.24} />
        <g stroke={ink} strokeWidth="5">
          <path d="M34 160 H366 V372 H34Z" fill="#cdb68c" />
          {bays.map((x) => <path key={x} d={`M${x - 48} 358 V194 Q${x - 48} 172 ${x} 172 Q${x + 48} 172 ${x + 48} 194 V358Z`} fill="#ffdf8f" />)}
        </g>
        {/* above the papers, with banners for Easter and the Fourth of July, or a wreath */}
        {bays.map((x) => <Fanlight key={x} at={[x, 213]} ink={ink} />)}
        {bunting && bays.map((x, i) => <Bunting key={x} at={[x, 175]} ink={ink} colors={bunting[i % bunting.length]} />)}
        {merry && bays.map((x) => <Wreath key={x} at={[x, 196]} ink={ink} />)}
        {pumpkins === 'plain' && <Wreath at={[bays[1], 196]} of="leaves" ink={ink} />}
      </Drawing>
      {/* the front, floodlit at night (the copper roof behind it isn't) */}
      <Drawing size={L} light="floodlit" over>
        <g stroke={ink} strokeWidth="5">
          {columns.map((x) => (
            <g key={x} fill="#fff4da">
              <path d={`M${x - 1} 166 H${x + 19} L${x + 17} 360 H${x + 1}Z`} />
              <path d={`M${x + 6} 180 V350 M${x + 12} 180 V350`} stroke="#d8c49b" strokeWidth="3" />
              <path d={`M${x - 6} 160 H${x + 24} V172 H${x - 6}Z M${x - 6} 356 H${x + 24} V368 H${x - 6}Z`} />
            </g>
          ))}
          <path d="M14 122 H386 V162 H14Z" fill="#fff4da" />
          {/* the round-topped stone arch that holds the clock and the date, then the ledge the whole roof sits on */}
          <path d="M112 112 Q136 104 136 78 V33 A64 64 0 0 1 264 33 V78 Q264 104 288 112Z" fill="#fff4da" />
          <path d="M149 108 V33 A51 51 0 0 1 251 33 V108" fill="#dcc08a" strokeWidth="4" />
          <path d="M191 -36 H209 L206 -17 H194Z" fill="#fff4da" strokeWidth="4" />
          <path d="M4 108 H396 V122 H4Z" fill="#fff4da" />
          <path d="M18 368 H382 V382 H18Z M8 382 H392 V396 H8Z M-4 396 H404 V410 H-4Z" fill="#f3e3bf" />
        </g>
        <text x="200.500" y="151.700" textAnchor="middle" fontSize="27" letterSpacing="1" fill={ink} style={chunky}>RESEARCH LIBRARY</text>
        {/* lit from below, brightest at the foot of each column */}
        <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.5" /><stop offset="0.45" stopColor="#ffe08a" stopOpacity="0.17" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></linearGradient>
        {columns.map((x) => <path key={x} className="glow" d={`M${x + 1.5} 173 H${x + 16.5} L${x + 15} 355 H${x + 3}Z`} fill="url(#beam)" />)}
        {merry && <Garland from={columns.map((x) => x + 9)} y={165} ink={ink} />}
      </Drawing>
      <Pumpkins box={`0 0 ${L.join(' ')}`} keep={2} at={[[68, 412, 0.95], [340, 411, 0.8, 'plain'], [103, 414, 0.62, 'plain'], [306, 413, 0.58]]} />
      <Spot of={L} at={[159, -6, 82]}><Clock {...time} /></Spot>
      <Spot of={L} at={[156, 83.5, 88]}><DateDisplay lettering={chunky} /></Spot>
      {papers.map(([id, title, note, lines, size, crop], i) => (
        <Spot key={id} of={L} at={[bays[i] - 38, 218, 76]}>
          <Paper id={id} title={title} note={note} lines={lines} size={size} crop={crop} show={show} />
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
function Shop({ show, calendar }) {
  const ink = '#3b2416';
  const { festive: lit, awning = ['#e8674c', '#fff4da'] } = useSeason();
  const lights = lit && festive;
  return (
    <>
      <Drawing size={P}>
        <ellipse className="shadow-day" cx="240" cy="402" rx="255" ry="19" fill="var(--shadow)" opacity="0.28" />
        <g stroke={ink} strokeWidth="5">
          {[0, 1, 2, 3].map((i) => <circle key={i} className="smoke" cx="392" cy="-8" r="13" fill="#ffffff" stroke="none" style={{ animationDelay: `${i * -1.5}s` }} />)}
          <path d="M408 90 V6 H376 V70" fill="#b5654a" /><path d="M370 -4 H414 V11 H370Z" fill="#cf7d5d" />
          <SnowCap on={[[370, -4], [414, -4]]} deep={8} line={3.5} ink={ink} />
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
          <SnowCap on={[[-15, 114], [240, -48], [495, 114]]} deep={8} line={3.5} ink={ink} />
          <circle cx="240" cy="51" r="23" fill="#fff4da" />
        </g>
      </Drawing>
      <Drawing size={P} lit over>
        <Glow id="shop-glow" at={[240, 406, 340, 52]} strength={0.24} />
        <Glow id="attic-glow" at={[240, 51, 72]} strength={0.4} />
        <g stroke={ink} strokeWidth="5">
          <circle cx="240" cy="51" r="15" fill="#ffd97a" strokeWidth="4" />
          <path d="M240 36 V66 M225 51 H255" strokeWidth="4" />
          <path d="M40 172 H440 V372 H40Z" fill="#f6d79c" />
          <path d="M90 172 V344 M140 172 V344 M190 172 V344 M240 172 V344 M290 172 V344 M340 172 V344 M390 172 V344" stroke="#dfb673" strokeWidth="3" />
          <path d="M40 344 H440 V372 H40Z" fill="#a86b3a" />
        </g>
      </Drawing>
      {/* string lights on both roof beams, clear of the sign below */}
      <Drawing size={P} lit over>
        <StringLights id="fairy-left" from={[240, -40]} to={[-9, 119]} colors={lights || undefined} />
        <StringLights id="fairy-right" from={[240, -40]} to={[489, 119]} colors={lights || undefined} />
      </Drawing>
      <Drawing size={P} over>
        <g stroke={ink} strokeWidth="5">
          <path d="M29 372 H451 V389 H29Z" fill="#d79a5a" />
          <path d="M62 381 H152 M196 380 H276 M320 381 H410" stroke="#a86b3a" strokeWidth="3" />
        </g>
        <Bush x={26} y={402} />
        {/* further in, since the library covers this corner */}
        <Bush x={433} y={402} />
      </Drawing>
      {/* hanging wooden signs, the links to each app; the awning hangs in front of their ropes */}
      <svg viewBox={`0 0 ${P[0]} ${P[1]}`} className="absolute inset-0 w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round">
        <clipPath id="icon"><rect x="-14" y="-20" width="28" height="28" rx="6.800" /></clipPath>
        {goods.map(([id, name], i) => (
          <g key={id} transform={`translate(${90 + i * 100} 231) scale(1.18)`}>
            <Link href={`/${id}`} onClick={opens(show, { kind: 'app', id, name })} aria-label={name} className="sign">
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
            return <path key={i} d={`M${a} 142 H${a + 47.1} L${b + 50.7} 178 Q${b + 50.7} 196 ${b + 25.3} 196 Q${b} 196 ${b} 178Z`} fill={awning[i % awning.length]} />;
          })}
        </g>
      </Drawing>
      {/* the sign, with a faint light on it at night */}
      <Drawing size={P} light="signlit" over>
        <g stroke={ink} strokeWidth="4">
          <path d="M62 95 Q150 86 240 87 Q330 85 418 94 Q413 117 418 141 Q330 147 240 146 Q150 148 62 140 Q67 117 62 95Z" fill="#a4683a" strokeWidth="5" />
          <path d="M72 106 Q160 97 250 99 T408 105 M72 130 Q150 136 240 134 T408 130" fill="none" stroke="#845027" strokeWidth="2.500" />
        </g>
        <text x="242" y="130" textAnchor="middle" fontSize="38" letterSpacing="4" fill="#fff3cf" stroke={ink} strokeWidth="6" paintOrder="stroke" style={chunky}>APP STORE</text>
        <radialGradient id="sign-light"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.26" /><stop offset="0.5" stopColor="#ffd98a" stopOpacity="0.13" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <ellipse className="glow" cx="240" cy="112" rx="235" ry="62" fill="url(#sign-light)" />
      </Drawing></div>
      <Spot of={P} at={[40, 202, 400, 160]} className="goods grid grid-cols-4">
        {goods.map(([id, name, Item, width]) => (
          <div key={id} className="h-full flex flex-col items-center justify-end">
            <div className="relative" style={{ width }}>
              <span className={`absolute ${id === 'planetaria' ? 'inset-x-[14%]' : '-inset-x-[6%]'} -bottom-[0.8cqw] h-[2cqw] rounded-[50%] bg-[#5a3418]/50`} />
              <div className="relative"><Item calendar={calendar} /></div>
            </div>
          </div>
        ))}
      </Spot>
      {/* standing in front of the counter and what's on it */}
      <Pumpkins box={`0 0 ${P.join(' ')}`} at={[[78, 406, 0.9], [382, 406, 0.74], [112, 408, 0.6, 'plain']]} />
    </>
  );
}

// The page opens on the sky, and scrolling brings the town up in front of it. On a wide screen the sky, mountains
// and name are fixed in place and rise more slowly than the town: the name from the middle of the open sky, and
// the mountains, which start low to leave plenty of sky. On a phone it's all one picture that scrolls together.
// `scroll` is how far that takes, as a share of the screen's height (the scene's top margin in the styles below).
const scroll = 0.54;
// Safari scrolls the page a moment before a script can shift anything on it, so shifting the buildings on their way up (`near`) makes them jitter.
// There they all just scroll together. This is something only Safari knows, for telling it apart here and in the styles below.
const safari = '(font: -apple-system-body) and (-webkit-appearance: none)';
const useParallax = (still) => {
  const town = useRef(null);
  useBeforeDrawing(() => {
    if (still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const [name, far, trees, nearer, nearest, planes, birds] = ['.title', '.far', '.treeline', '.nearer', '.nearest', '.planes', '.flock'].map((part) => town.current.querySelector(part));
    const places = window.CSS?.supports?.(safari) ? [] : [...town.current.querySelectorAll('[data-near]')];
    const balloons = [...town.current.querySelectorAll('.balloon')];
    const orbs = [...town.current.querySelectorAll('.orb, .stars, .clouds, .northern-lights, .fireworks-sky, .among-stars')];
    const under = town.current.querySelector('.under-name');
    let frame;
    const move = (element, y) => { element.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`; };
    const reset = () => {
      [name, far, trees, nearer, nearest, planes, birds, ...balloons, ...places].forEach((element) => { element.style.transform = ''; });
      orbs.forEach((orb) => orb.style.removeProperty('--low'));
      under.style.opacity = '';
      under.style.visibility = '';
    };
    const update = () => {
      frame = null;
      const screen = window.innerHeight;
      if (window.innerWidth < 768) { reset(); return; }
      const y = Math.max(0, window.scrollY);
      const seen = Math.min(1, y / (screen * scroll));
      move(name, (1 - seen) * 0.19 * screen); // from the middle of the open sky
      // the words under the name are gone by the time the library's flag gets there
      under.style.opacity = Math.max(0, 1 - seen * 1.8).toFixed(3);
      under.style.visibility = seen > 0.55 ? 'hidden' : '';
      move(far, (1 - seen) * 0.3 * screen);
      move(trees, (1 - seen) * 0.35 * screen);
      move(nearer, (1 - seen) * 0.42 * screen);
      move(nearest, (1 - seen) * 0.46 * screen);
      orbs.forEach((orb) => orb.style.setProperty('--low', (1 - seen).toFixed(4))); // see the sky's styles
      // the birds and planes pass in front of the clouds and behind the mountains, so they go up by more than the one (0.19) and less than the other (0.3)
      [[birds, 0.22], [planes, 0.25]].forEach(([flyer, by]) => move(flyer, -seen * by * screen));
      // the balloons float up as the town comes into view
      // (in tall windows the name reaches almost to the sides, so there they start lower and end higher, clear of the words)
      const more = window.innerWidth / screen <= 1.25 ? 13 : 0;
      balloons.forEach((balloon) => move(balloon, ((1 - seen) * (+balloon.dataset.rise + more) * screen) / 100));
      places.forEach((place) => move(place, ((1 - seen) * place.dataset.near * screen) / 100));
    };
    const queue = () => { frame = frame || requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      // back to how it all is at the top
      reset();
    };
  }, [still]);
  return town;
};

// Glides down to the town, at the bottom of the page. (On a phone it's already in view, so there's no button.)
// Scrolling, tapping or pressing a key takes over from it.
const explore = () => {
  const from = window.scrollY;
  const to = document.documentElement.scrollHeight - window.innerHeight;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollTo(0, to); return; }
  const stops = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const start = performance.now();
  let frame;
  const stop = () => {
    cancelAnimationFrame(frame);
    stops.forEach((name) => window.removeEventListener(name, stop));
  };
  const step = (now) => {
    const t = Math.min(1, Math.max(0, now - start) / 1600);
    window.scrollTo({ top: from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), behavior: 'instant' });
    if (t < 1) frame = requestAnimationFrame(step); else stop();
  };
  stops.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  frame = requestAnimationFrame(step);
};

// What's in the buildings can't be pressed on a phone or above the list, or reached with a keyboard or a screen reader: it's all in the list
const useDecor = (town, always) => {
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 767.98px)');
    const set = () => town.current?.querySelectorAll('.decor').forEach((place) => place.toggleAttribute('inert', always || phone.matches));
    set();
    phone.addEventListener('change', set);
    return () => phone.removeEventListener('change', set);
  }, [town, always]);
};

// The opening only plays on a fresh visit. `seen` covers coming back from another page of the site; the script covers
// the browser's back button loading the whole page again, and runs before anything is drawn.
let seen = false;
// It also gives the page roughly the color of the sky until the real one is drawn (see .told below).
const cameBack = "var h=new Date().getHours();document.currentScript.parentNode.style.backgroundColor=h<6||h>17?'#1d2b59':'#55a6e0';if ((performance.getEntriesByType('navigation')[0] || {}).type === 'back_forward') document.documentElement.classList.add('returned')";

// at the very bottom, below the track, or on a phone below the list
const Copyright = () => <p className={`copyright ${soft.className}`} suppressHydrationWarning>© {new Date().getFullYear()} Joseph Rupertus<Link href="/privacy">Privacy Policy</Link></p>;

// The town and the Glance page are both this, so going from one to the other only changes `list`, and everything in the sky carries on.
// `list`: the Glance page, which is the same as the town on a phone. On a wide screen it's the view from the top of the town, with the list in front.
export default function Town({ videos, holiday: guess, list = false }) {
  const [back] = useState(seen);
  // the opening doesn't play when coming back from the Glance page either
  const switched = useRef(false);
  if (list) switched.current = true;
  const returned = back || switched.current;
  useEffect(() => { seen = true; }, []);
  // it's day or night here by the clock, so dark mode is off until you leave
  useEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    root.classList.remove('dark');
    return () => root.classList.toggle('dark', wasDark);
  }, []);
  const town = useParallax(list);
  useDecor(town, list);
  useGlide(town, list);
  // what the clock (day.js) has put on the page itself, which React would otherwise take off when `list` changes
  const kept = ['night', 'flying', 'told', 'warning'].filter((name) => town.current?.classList.contains(name)).join(' ');
  const calendar = useCalendar(guess);
  const { holiday } = calendar;
  const time = useDay(town, holiday);
  const [popup, setPopup] = useState(null);
  return (
    <SeasonProvider holiday={holiday}>
    <main ref={town} data-season={holiday} className={`town font-literata ${list ? 'strip' : ''} ${returned ? 'returned' : ''} ${kept}`} style={groundStyle(holiday)} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: cameBack }} />
      <PageInfo path={list ? '/portfolio' : '/'} />
      <Views at={list ? '/portfolio' : '/'} />
      <Sky />
      <NorthernLights />
      <FarSky />
      <Fireworks />
      {/* printed on the sky, so everything else passes in front of it */}
      <header className="intro text-center px-6">
        <div className="title">
          <h1><CloudName /></h1>
          <div className={`under-name ${soft.className}`}>
            <p className="tagline">I like creating things that people find useful and fun.</p>
            <button type="button" className="explore" onClick={explore} aria-label="Down to the town">
              <svg viewBox="0 0 10 16" aria-hidden="true"><path d="M5 1 V14 M1 10 L5 14.500 L9 10" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </header>
      <SkyLife />
      <Planes lettering={chunky} list={list} />
      <Flickering />
      <div className="far"><Mountains className="hidden md:block" /><Mountains range={close} className="md:hidden" /></div>
      <Treeline />
      <Balloons />
      {/* on the Glance page it's still there, just not to be seen, so that nothing has to start over */}
      <div className="scene" inert={list ? '' : undefined}>
        <div className="grass" />
        {/* keys keep each one's scroll position its own when others are added or removed */}
        <Place key="grove" x={0} bottom={100} w={100} z={0} near={-2}><Grove /></Place>
        {/* a little smaller on a phone, to leave room for the trees */}
        <Place key="shop" x={2.3} bottom={77} w={35} phone={{ x: 6.1, bottom: 77, w: 32.2 }} z={1} decor><Shop show={setPopup} calendar={calendar} /></Place>
        <Place key="library" x={32.45} bottom={81} w={35.1} phone={{ x: 33.85, bottom: 81, w: 32.3 }} z={3} near={3} decor><Library time={time} show={setPopup} /></Place>
        <Place key="theater" x={61} bottom={77} w={37.5} phone={{ x: 60.1, bottom: 77, w: 34.5 }} z={2} decor><Theater key={list ? 'glance' : 'town'} videos={videos} /></Place>
        <Place key="ground" x={0} bottom={100} w={100} z={0}><Ground /></Place>
        <Place key="cobbles" x={0} bottom={100} w={100} z={0} phone={false}><Cobbles /></Place>
        <Place key="fountain" x={43.25} bottom={94} w={13.5} z={4} near={7} phone={false}><Fountain /></Place>
        <Place key="streetlamps" x={0} bottom={100} w={100} z={4} near={5} phone={false}><StreetLamps /></Place>
        {/* on the same line as the station, just behind the track, and as tall as it is */}
        <Place key="board" x={3.01} bottom={105.1} w={17.28} z={5} near={13} phone={false}><Board show={setPopup} lettering={chunky} /></Place>
        {/* on a phone there's no station, and the whole train stops in the middle */}
        <Place key="train" x={56.3} bottom={109.5} w={22} phone={{ x: 19.4, bottom: 100.5, w: 36 }} z={6} near={13}><Train lettering={chunky} show={setPopup} /></Place>
      </div>
      {/* everything that's in the buildings */}
      <div className={`below ${list ? 'panel' : 'md:hidden'}`}><List videos={videos} /><LittleTrain lettering={chunky} /></div>
      <Copyright />
      <Popup item={popup} onClose={() => setPopup(null)} lettering={chunky} />
      <style jsx global>{`
        main a, main a:hover { color: inherit; }
        .town { position: relative; overflow: hidden; overflow: clip; user-select: none; }
        /* on a phone the whole town is on the first screen. From the top: a strip of sky for the sun and moon (--above), the name, the line
           under it (down to --words, at their closest), the balloons (from --cluster), then the town (from --start). On a taller phone there's some
           sky left over (--slack): almost half goes around the name (--room), and the rest above and below the balloons */
        .town { --above: 14px; --name: min(88vw, 50vh); --name: min(88vw, 50svh); --words: calc(var(--above) + 136px + var(--name) * 0.32); --start: max(100vh - 56.25vw, var(--words) + 74px); --start: max(100svh - 56.25vw, var(--words) + 74px); --spread: clamp(16px, var(--start) - var(--words) - 92px, 84px); --slack: calc(var(--start) + 4vw - var(--words) - 86px - var(--spread)); --room: max(0px, var(--slack) * 0.48); --cluster: calc(var(--words) + (var(--slack) + var(--room)) * 0.5); --sky-height: calc(var(--start) + 56.25vw); }
        .intro { position: relative; color: #2c5a86; transition: color 0.4s; padding-top: calc(64px + var(--above) + var(--room) * 0.62); height: var(--start); }
        /* the color of the clouds */
        .under-name { margin-top: calc(16px + var(--room) * 0.38); font-weight: 600; letter-spacing: 0.02em; line-height: 1.3; font-variation-settings: 'SOFT' 100, 'WONK' 1; color: rgba(255, 255, 255, 0.92); transition: color 0.4s; }
        .night .under-name { color: rgba(174, 183, 218, 0.74); }
        .explore { display: none; margin-top: 12px; padding: 10px 14px; font-size: 16px; color: inherit; }
        .explore svg { display: inline-block; width: 0.8em; vertical-align: -0.12em; transition: transform 0.25s ease-out; }
        .explore:hover svg, .explore:focus-visible svg { transform: translateY(3px); }
        .tagline { font-size: 19px; max-width: 17em; margin: 0 auto; text-wrap: balance; }
        /* the list, from the railroad down */
        .below { position: relative; z-index: 1; padding: 0 20px 48px; background: #ebebeb; color: #171717; font-size: 16px; line-height: 1.375; user-select: text; transition: background 0.4s, color 0.4s; }
        .below > :first-child { margin-top: 0; padding-top: 32px; }
        .night .below { background: #0a0a0a; color: #f5f5f5; }
        .copyright { position: absolute; z-index: 1; left: 0; right: 0; bottom: 10px; text-align: center; font-size: 10px; font-weight: 520; line-height: 1; letter-spacing: 0.02em; font-variation-settings: 'SOFT' 100, 'WONK' 1; color: #6b6b6b; pointer-events: none; }
        .copyright a, .copyright a:hover { margin-left: 18px; color: inherit; pointer-events: auto; }
        .copyright a:hover, .copyright a:focus-visible { text-decoration: underline; }
        .night .copyright { color: #8f8f8f; }
        @media (max-width: 767.98px) { .town > .views { display: none; } }
        .scene { position: relative; width: 100%; aspect-ratio: 16 / 9; container-type: inline-size; pointer-events: none; }
        .place { position: absolute; left: var(--mx, var(--x)); bottom: var(--mb, var(--b)); width: var(--mw, var(--w)); z-index: var(--z); container-type: inline-size; pointer-events: none; }
        .place a, .place button, .place iframe, .place .thing { pointer-events: auto; }
        .decor[inert] * { pointer-events: none; }
        .far, .treeline, .grass { pointer-events: none; }
        .treeline { display: none; }
        .cloud-name { width: var(--name); margin: 0 auto; }
        /* starts at the horizon, with the mountains standing on it */
        .far { position: absolute; left: 0; right: 0; top: calc(var(--start) + 32vw); }
        .far { height: 60vw; background: var(--hill, #93b7da); }
        /* the grass is part of the town, starting just beyond the furthest tree and running past every edge of the screen */
        .grass { position: absolute; left: -200vw; right: -200vw; top: 59%; bottom: 0; background: linear-gradient(var(--grass-far, var(--ground-far)), var(--grass-near, var(--ground-near))); }
        .mountains { position: absolute; left: 50%; transform: translateX(-50%); bottom: calc(100% - 2px); max-width: none; width: 960vw; height: 44vw; overflow: visible; }
        .title, .far, .treeline, .place[data-near] { will-change: transform; }
        .night .intro { color: #eef3ff; }
        /* gray enough to be read in front of the moon */
        .puffs { transition: fill 0.4s, opacity 0.4s; }
        .night .puffs { fill: #aeb7da; opacity: 0.92; }
        .dims { filter: var(--dim, none); }
        /* shadows on the ground go with the daylight, since at night the light comes from the buildings and lamps */
        .shadow-day { fill-opacity: calc(1 - var(--dark, 0)); }
        /* one season fades into the next, except on the calendar, where the page is torn off */
        .holidays { view-transition-name: holidays; }
        ::view-transition { pointer-events: none; }
        ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 0.6s; }
        ::view-transition-old(holidays) { display: none; }
        ::view-transition-new(holidays) { animation: none; }
        .signlit { filter: var(--dim-sign, none); }
        .flaglit { filter: var(--dim-less, none); }
        .floodlit { filter: var(--dim-least, none); }
        .hill { fill: var(--hill, #93b7da); }
        .snow { fill: var(--snow, #e6f1f8); }
        .sign { transform-origin: 0 -58px; }
        .sign:hover, .sign:focus-visible { animation: wiggle 0.9s ease-in-out; }
        /* the opening: the name puffs up a letter at a time, then the lines under it fade in as the balloons go up (see balloons.js) */
        @media (prefers-reduced-motion: no-preference) {
          .puffs { transform-box: fill-box; transform-origin: 50% 60%; animation: puff 0.8s cubic-bezier(0.3, 1.3, 0.5, 1) backwards; }
          .under-name > * { animation: appear 1.4s ease-out 1.7s backwards; }
          .under-name > .explore { animation-delay: 2.1s; }
        }
        .returned :is(.puffs, .under-name > *, .launch) { animation: none; }
        .returned .cloud { animation-name: drift, none; }
        /* on a phone it's all just there */
        @media (max-width: 767.98px) {
          .town :is(.puffs, .under-name > *, .launch) { animation: none; }
          .town .cloud { animation-name: drift, none; }
          /* and so are the lights, if it opens at night */
          .town :is(.glow, .intro, .puffs, .under-name, .below, .neon-glow, .neon-core, .neon-tube path) { transition: none; }
        }
        @keyframes puff { from { opacity: 0; transform: scale(0.55); } }
        @keyframes appear { from { opacity: 0; } }
        @keyframes wiggle { 15% { transform: rotate(4deg); } 35% { transform: rotate(-3deg); } 55% { transform: rotate(2deg); } 75% { transform: rotate(-1deg); } }
        .bulb { animation: bulb 1.6s steps(1) infinite; }
        .late { animation-delay: -0.8s; }
        @keyframes bulb { 50% { fill: #f0b53a; } }
        .flag-still { display: none; }
        .neon-glow { stroke: #5dffb0; stroke-width: 20px; opacity: 0; }
        .neon-backing { stroke-width: 15px; }
        .neon-tube path { stroke: #fff3cf; transition: stroke 0.4s; }
        .neon-tube { stroke-width: 8.5px; }
        .neon-core { stroke: #e2fff0; stroke-width: 2.6px; opacity: 0; }
        .night .neon-glow { opacity: 0.5; }
        .night .neon-tube path { stroke: #2fe08c; }
        .night .neon-core { opacity: 1; }
        .neon-glow, .neon-core { transition: opacity 0.4s; }
        .smoke { transform-box: fill-box; transform-origin: center; opacity: 0; animation: smoke 6s linear infinite; }
        @keyframes smoke {
          0% { transform: translate(0, 10px) scale(0.5); opacity: 0; }
          15% { opacity: 0.85; }
          100% { transform: translate(36px, -110px) scale(1.9); opacity: 0; }
        }
        .curtain { transform-origin: 74px 196px; animation: curtain 5s ease-in-out infinite alternate; }
        @keyframes curtain { to { transform: scaleX(1.04); } }
        @media (prefers-reduced-motion: reduce) {
          .bulb, .smoke, .curtain, .sign:hover, .sign:focus-visible { animation: none; }
          .flag-still { display: inline; }
          .flag-waving { display: none; }
        }
        /* until the page knows what time it is (.told, day.js) nothing fades, and on a wide screen nothing is shown, so that it's never day for a moment at night.
           Without scripts it's shown anyway, after a while. */
        .town:not(.told), .town:not(.told) *, .town:not(.told) *::before { transition: none !important; }
        @media (min-width: 768px) { .town:not(.told) > * { animation: untold 2.5s steps(1) backwards; } }
        @keyframes untold { from { visibility: hidden; } }
        @media (min-width: 768px) {
          /* the 14px are room for the copyright, and the name is that much higher to match */
          .town { min-height: calc(154vh + 14px); display: flex; flex-direction: column; align-items: center; }
          /* low enough that the library's flag finishes just below the name */
          .intro { position: fixed; left: 0; right: 0; top: -14px; height: auto; padding-top: calc(max(7.75vh, (100vh - 51.75vw) / 2) + min(1.5vw, 2.56vh) - 6.6vmin); }
          .cloud-name { width: 74vmin; margin: 0 auto; }
          .under-name { margin-top: 46px; }
          .explore { display: inline-block; }
          .tagline { font-size: 21px; max-width: none; }
          .far { position: fixed; top: 57vh; height: 20vh; }
          /* on the horizon, just behind the grass, once the town is in view */
          .treeline { display: block; position: fixed; left: 0; right: 0; top: 44.5vh; height: 13vh; }
          .grass { bottom: auto; height: 400vh; }
          /* centered, but in short windows never so high that the flag reaches the name,
             nor so tall that the front of the square is cut off */
          .scene { flex: none; margin-top: calc(54vh + max(7.75vh, (100vh - 51.75vw) / 2)); width: min(92vw, 150vh); height: auto; }
          .mountains { width: auto; height: 38vh; }
          .copyright { bottom: 4px; color: rgba(38, 48, 66, 0.6); transition: color 0.4s; }
          .night .copyright { color: rgba(214, 222, 250, 0.6); }
          .place { left: var(--x); bottom: var(--b); width: var(--w); }
        }
        @media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
          .place { transform: translateY(var(--near)); }
          @supports ${safari} { .place { transform: none; } }
          .title { transform: translateY(19vh); }
          .far { transform: translateY(30vh); }
          .treeline { transform: translateY(35vh); }
          .nearer { transform: translateY(42vh); }
          .nearest { transform: translateY(46vh); }
          .sky .orb, .sky .stars, .sky .clouds, .town .northern-lights, .town .fireworks-sky, .sky-life .among-stars { --low: 1; }
        }
        /* the Glance page is what's at the top of the town, held still, with the list scrolling over it instead of the buildings coming up.
           Everything in the sky is a little lower, and the name and the line under it higher, just below where the sun and moon pass. */
        @media (min-width: 768px) {
          .strip { --name-top: max(82px, 13.5vh); display: block; min-height: 100vh; padding-top: calc(var(--name-top) + 5vmin + 70px + 4vh); }
          .strip .explore { display: none; }
          .strip .scene { position: absolute; top: 0; opacity: 0; }
          .strip .title { transform: none; }
          /* as if looking up a little: everything's lower than in the town, the closer the more, except the sun, moon and stars.
             (The mountains are at 30vh there, the rows of trees at their feet at 35, 42 and 46vh, and the balloons at --rise, or 13vh more in a tall window.) */
          .strip .treeline { transform: translateY(44vh); }
          .strip .nearer { transform: translateY(53vh); }
          .strip .nearest { transform: translateY(59vh); }
          @media (prefers-reduced-motion: no-preference) {
            .strip .clouds { transform: translateY(3vh); }
            .strip .flock { transform: translateY(4.5vh); }
            .strip .planes { transform: translateY(6vh); }
            .strip .far { transform: translateY(38vh); }
            .strip .balloon { transform: translateY(calc(var(--rise) + 11vh)); }
            @media (max-aspect-ratio: 5/4) { .strip .balloon { transform: translateY(calc(var(--rise) + 20vh)); } }
          }
          .strip .intro { position: absolute; top: 0; padding-top: var(--name-top); }
          /* above the name in a tall window too, where it's higher than in the town */
          .strip .cloud.high { top: var(--y); }
          .strip .cloud-name { width: min(50vmin, 47vw); }
          .strip .under-name { margin-top: 18px; }
          .strip .tagline { font-size: min(16px, 1.85vw); }
          .strip :is(.puffs, .under-name > *, .launch) { animation: none; }
          /* where there's no room for the balloons beside the list, they're beside the name and scroll away with it */
          @media (max-width: 1339.98px) { .strip .balloon { position: absolute; top: calc(var(--top) - 4vh); transform: none; } }
          /* the list is on a see-through panel */
          .below.leaving { position: absolute; left: 0; right: 0; pointer-events: none; }
          .below.panel { padding: 0 max(20px, 50% - 316px) 190px; background: none; pointer-events: none; }
          /* only what's in it can be pressed, since the balloons are behind the empty space on either side */
          .below.panel:not(.leaving) > * { pointer-events: auto; }
          .below.panel::before { content: ''; position: absolute; z-index: -1; top: 0; bottom: 34px; left: max(0px, 50% - 352px); right: max(0px, 50% - 352px); border-radius: 28px; background: rgba(255, 255, 255, 0.64); transition: background 0.4s; }
          .night .below.panel::before { background: rgba(15, 21, 50, 0.7); }
          .below.panel [class*='text-neutral-600'] { color: #3d4a57; }
          .night .below.panel [class*='text-neutral-600'] { color: #bcc5e2; }
          .below.panel [class*='border-neutral-400'] { border-color: rgba(23, 40, 60, 0.3); }
          .night .below.panel [class*='border-neutral-400'] { border-color: rgba(214, 222, 250, 0.3); }
          .strip .copyright { bottom: 7px; left: 50%; right: auto; transform: translateX(-50%); padding: 5px 12px; border-radius: 10px; background: rgba(255, 255, 255, 0.8); color: #2b3d52; white-space: nowrap; }
          .strip.night .copyright { background: rgba(15, 21, 50, 0.8); color: #bcc5e2; }
        }
      `}</style>
    </main>
    </SeasonProvider>
  );
}
