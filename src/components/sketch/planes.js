import { useEffect, useRef } from 'react';
import { useSeason } from './seasons';

// About once a minute, a little propeller plane crosses the open sky, always above the name. Each flight has a shade, height,
// speed and direction of its own, and now and then a loop. Once in a while it tows a banner instead.
const rarely = 1 / 6; // of flights
const phrases = ['WELCOME', 'HOLD THE CLOCK', 'TRAIN ON THE NINES', 'FLIP THE CALENDAR']; // what the banners say, one picked at random; add more here. Half of the time it's one of the season's own, if it has any (`banners` in seasons.js)
const paints = [['#ffffff', '#c3c8d1'], ['#e9ebef', '#a3aab6'], ['#c9ced6', '#f4f5f7']]; // whites and grays: body, wings
const ink = '#352a45';
const between = (low, high) => low + Math.random() * (high - low);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// The way across, as keyframes. Worked out from left to right, then mirrored for flights the other way.
const plot = (width, height, size, towed) => {
  const wide = width >= 768;
  const back = Math.random() < 0.5;
  // on a phone there's just a strip of sky up there, in pixels (--above in town.js)
  const base = wide ? height * between(0.07, 0.15) : between(62, 84);
  const sway = wide ? height * between(0.008, 0.025) : between(2, 5);
  const waves = between(1, 2.2) * Math.PI;
  const start = between(0, Math.PI * 2);
  const climb = wide ? height * between(-0.05, 0.05) : between(-8, 8);
  const loops = !towed && base > (wide ? height * 0.125 : 74) && Math.random() < 0.55;
  // on a phone, in the left half, clear of the link in the corner
  const spot = wide ? between(0.3, 0.7) : between(0.28, 0.45);
  const loop = loops ? (back && !wide ? 1 - spot : spot) : null;
  const radius = wide ? Math.min(height * 0.055, width * 0.09) : 27;
  const room = size + towed; // off either side, for the banner to clear the screen
  const at = (t) => [-room + t * (width + room * 2), base + Math.sin(start + t * waves) * sway + (0.5 - t) * climb];
  const points = [];
  for (let i = 0; i <= 60; i += 1) {
    points.push(at(i / 60));
    if (loop !== null && i === Math.round(loop * 60)) {
      const [x, y] = at(i / 60);
      for (let n = 1; n < 32; n += 1) {
        const a = (n / 32) * Math.PI * 2;
        points.push([x + Math.sin(a) * radius, y - (1 - Math.cos(a)) * radius]);
      }
    }
  }
  let far = 0;
  let turn = 0;
  const flown = points.map(([x, y], i) => {
    const [px, py] = points[Math.max(0, i - 1)];
    const [nx, ny] = points[Math.min(points.length - 1, i + 1)];
    far += Math.hypot(x - px, y - py);
    // the nearest way round to the new heading, so that loops keep turning
    const heading = (Math.atan2(ny - py, nx - px) * 180) / Math.PI;
    turn += ((((heading - turn) % 360) + 540) % 360) - 180;
    return { x, y, turn, far };
  });
  return {
    far,
    back,
    frames: flown.map((p) => ({
      offset: p.far / far,
      transform: `translate(${(back ? width - p.x : p.x).toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${(back ? -p.turn : p.turn).toFixed(1)}deg) scaleX(${back ? -1 : 1})`,
    })),
  };
};

// Writes on the banner and cuts the cloth to fit, with a notch in the far end. Gives its length, in the plane's own units.
const letter = (plane, phrase) => {
  const [cloth, words, ruler] = ['.cloth > path', '.cloth textPath', '.ruler'].map((part) => plane.querySelector(part));
  words.textContent = phrase;
  ruler.textContent = phrase; // measured in a straight line, since Safari leaves out whatever doesn't fit on the curve
  const long = ruler.getComputedTextLength() + 44;
  const [near, middle, end] = [-92, -92 - long / 2, -92 - long];
  cloth.setAttribute('d', `M${near} -21 Q${near - long / 4} -29 ${middle} -21 T${end} -21 L${end + 16} 2 L${end} 25 Q${end + long / 4} 33 ${middle} 25 T${near} 25Z`);
  return long;
};
// Lays the words along the cloth's own wave, midway down it and clear of the notch. Flying the other way the whole plane is mirrored,
// so the words are turned back around and read from the plane's end.
const lay = (plane, long, back) => {
  const [line, text, words] = ['#banner-line', '.cloth text', '.cloth textPath'].map((part) => plane.querySelector(part));
  const [from, bend] = back ? [92, -8] : [-92 - long, 8];
  line.setAttribute('d', `M${from} 12.5 Q${from + long / 4} ${12.5 + bend} ${from + long / 2} 12.5 T${from + long} 12.5`);
  words.setAttribute('startOffset', line.getTotalLength() / 2 + (back ? -8 : 8));
  text.setAttribute('transform', back ? 'scale(-1 1)' : '');
};

const Layer = ({ className = '', children }) => (
  <svg viewBox="-60 -36 120 72" className={`plane-layer ${className}`} strokeLinejoin="round" strokeLinecap="round">{children}</svg>
);
const Plane = ({ lettering }) => (
  <div className="plane">
    <Layer className="plane-body">
      <g className="banner" stroke={ink}>
        <path d="M-52 2 L-92 -14 M-52 2 L-92 18" fill="none" strokeWidth="2" />
        <g className="cloth">
          <path fill="var(--cloth)" strokeWidth="4" />
          <defs><path id="banner-line" /></defs>
          <text textAnchor="middle" fontSize="29" letterSpacing="1" fill="var(--letters)" stroke="none" style={lettering}><textPath href="#banner-line" /></text>
          <text className="ruler" fontSize="29" letterSpacing="1" visibility="hidden" style={lettering} />
        </g>
      </g>
      <g stroke={ink} strokeWidth="4">
        <path d="M-42 0 L-53 -23 H-40 L-24 -7Z" fill="var(--wing)" />
        <path d="M-46 0 C-30 -12 8 -13 30 -8 C42 -5 44 8 32 12 C8 17 -24 13 -46 4Z" fill="var(--body)" />
        <path d="M-4 -10 C-2 -22 14 -23 19 -9Z" fill="#cfeaf6" />
        <path d="M30 -8 C42 -5 44 8 32 12 C28 6 28 -2 30 -8Z" fill="#8f97a5" />
        <path d="M-40 3 C-24 7 0 8 22 6" fill="none" stroke="var(--wing)" strokeWidth="3.500" />
        <path d="M-54 -1 H-32 V4 H-54Z" fill="var(--wing)" />
        <path d="M-14 6 L-25 27 H-8 L14 7Z" fill="var(--wing)" />
        <ellipse className="propeller" cx="43" cy="2" rx="2.500" ry="18" fill="#fff" fillOpacity="0.6" strokeWidth="2.500" />
      </g>
    </Layer>
    {/* lights on the wing and tail, at night */}
    <Layer className="glow">
      <g className="blink"><circle cx="-17" cy="27" r="11" fill="#ff5d4d" opacity="0.3" /><circle cx="-17" cy="27" r="4" fill="#ff7a68" /></g>
      <g className="blink blink-late"><circle cx="-47" cy="-23" r="10" fill="#fff" opacity="0.25" /><circle cx="-47" cy="-23" r="3.500" fill="#fff" /></g>
    </Layer>
  </div>
);

export default function Planes({ lettering }) {
  const sky = useRef(null);
  const greetings = useRef();
  greetings.current = useSeason().banners || [];
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const plane = sky.current.querySelector('.plane');
    let timer;
    let flight;
    let last; // what the last banner said, so as not to say it twice in a row
    const fly = () => {
      timer = setTimeout(fly, between(50000, 70000));
      const [width, height] = [window.innerWidth, window.innerHeight];
      const [body, wing] = pick(paints);
      // the smaller ones are further away, so they seem slower too
      const towing = width >= 768 && Math.random() < rarely; // there's no room for a banner on a phone
      const near = towing ? 1 : between(0.6, 1);
      const size = Math.min(width, height) * (width >= 768 ? 0.073 : 0.128) * near;
      plane.style.width = `${size}px`;
      plane.style.setProperty('--body', body);
      plane.style.setProperty('--wing', wing);
      plane.classList.toggle('towing', towing);
      let long;
      if (towing) {
        const fresh = (list) => list.filter(([phrase]) => phrase !== last);
        const special = Math.random() < 0.5 ? fresh(greetings.current) : [];
        const [phrase, cloth, letters] = pick(special.length ? special : fresh(phrases.map((plain) => [plain, '#fff8e6', '#d2402f'])));
        last = phrase;
        plane.style.setProperty('--cloth', cloth);
        plane.style.setProperty('--letters', letters);
        long = letter(plane, phrase);
      }
      const { far, back, frames } = plot(width, height, size, towing ? ((long + 40) * size) / 120 : 0);
      if (towing) lay(plane, long, back);
      plane.style.visibility = 'visible';
      flight = plane.animate(frames, { duration: Math.min(45000, (far / (width * near)) * between(17000, 24000)) });
      flight.onfinish = () => { plane.style.visibility = 'hidden'; };
    };
    timer = setTimeout(fly, between(8000, 25000));
    return () => { clearTimeout(timer); flight?.cancel(); };
  }, []);
  return (
    <div ref={sky} className="planes" aria-hidden="true">
      <Plane lettering={lettering} />
      <style jsx global>{`
        .planes { position: absolute; inset: 0 0 auto; height: var(--sky-height); overflow: hidden; pointer-events: none; will-change: transform; }
        @media (min-width: 768px) { .planes { position: fixed; inset: 0; height: auto; } }
        .plane { position: absolute; left: 0; top: 0; visibility: hidden; will-change: transform; }
        .plane-layer { position: absolute; left: -50%; top: 0; width: 100%; transform: translateY(-50%); overflow: visible; }
        .plane-body { filter: var(--dim-sign, none); }
        .banner { display: none; }
        .towing .banner { display: block; }
        .cloth { transform-origin: -92px 2px; animation: flutter 1.3s ease-in-out infinite alternate; }
        @keyframes flutter { from { transform: skewY(-1.6deg); } to { transform: skewY(1.6deg) scaleX(0.99); } }
        .propeller { transform-box: fill-box; transform-origin: center; animation: propeller 0.16s linear infinite alternate; }
        @keyframes propeller { to { transform: scaleY(0.25); } }
        .blink { animation: blink 1.4s steps(1) infinite; }
        .blink-late { animation-delay: -0.7s; }
        @keyframes blink { 25% { opacity: 0; } }
      `}</style>
    </div>
  );
}
