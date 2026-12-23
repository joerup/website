import { useEffect, useRef } from 'react';

// About once a minute, a little propeller plane crosses the open sky, always above the name (on a phone, below the balloons). Each flight has a shade, height,
// speed and direction of its own, and now and then a loop. Once in a while it tows a banner instead.
const rarely = 1 / 6; // of flights
const phrases = ['WELCOME', 'HOLD THE CLOCK']; // what the banners say, one picked at random; add more here
const paints = [['#ffffff', '#c3c8d1'], ['#e9ebef', '#a3aab6'], ['#c9ced6', '#f4f5f7']]; // whites and grays: body, wings
const ink = '#352a45';
const between = (low, high) => low + Math.random() * (high - low);

// The way across, as keyframes. Worked out from left to right, then mirrored for flights the other way.
const plot = (width, height, size, towed, level) => {
  const wide = width >= 768;
  const base = level ?? height * (wide ? between(0.07, 0.15) : between(0.44, 0.6));
  const sway = level ? 4 : height * between(0.008, 0.025);
  const waves = between(1, 2.2) * Math.PI;
  const start = between(0, Math.PI * 2);
  const climb = level ? 0 : height * between(-0.05, 0.05);
  const loop = !towed && base > height * (wide ? 0.125 : 0.4) && Math.random() < (wide ? 0.55 : 0.4) ? between(0.3, 0.7) : null;
  const radius = Math.min(height * (wide ? 0.055 : 0.065), width * 0.09);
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
  const back = Math.random() < 0.5;
  return {
    far,
    back,
    frames: flown.map((p) => ({
      offset: p.far / far,
      transform: `translate(${(back ? width - p.x : p.x).toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${(back ? -p.turn : p.turn).toFixed(1)}deg) scaleX(${back ? -1 : 1})`,
    })),
  };
};

// On a phone: halfway between the lowest balloon and the town, where nothing covers a banner
const clearing = () => {
  const balloons = [...document.querySelectorAll('.balloon')].map((balloon) => balloon.offsetTop + balloon.offsetHeight);
  const town = document.querySelector('.intro').offsetHeight;
  return (Math.max(town * 0.7, ...balloons) + town) / 2;
};

// Writes on the banner and cuts the cloth to fit, with a notch in the far end. Gives its length, in the plane's own units.
const letter = (plane, phrase) => {
  const [cloth, words] = ['path', 'text'].map((part) => plane.querySelector(`.cloth ${part}`));
  words.textContent = phrase;
  const long = words.getComputedTextLength() + 44;
  const [near, middle, end] = [-92, -92 - long / 2, -92 - long];
  words.setAttribute('x', middle + 8);
  cloth.setAttribute('d', `M${near} -21 Q${near - long / 4} -29 ${middle} -21 T${end} -21 L${end + 16} 2 L${end} 25 Q${end + long / 4} 33 ${middle} 25 T${near} 25Z`);
  return long + 40;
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
          <path fill="#fff8e6" strokeWidth="4" />
          <text y="12" textAnchor="middle" fontSize="29" letterSpacing="1" fill="#d2402f" stroke="none" style={lettering} />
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
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const plane = sky.current.querySelector('.plane');
    let timer;
    let flight;
    const fly = () => {
      timer = setTimeout(fly, between(50000, 70000));
      const [width, height] = [window.innerWidth, window.innerHeight];
      const [body, wing] = paints[Math.floor(Math.random() * paints.length)];
      // the smaller ones are further away, so they seem slower too
      const towing = Math.random() < rarely;
      const near = towing ? 1 : between(0.6, 1);
      const size = Math.min(width, height) * (width >= 768 ? 0.073 : towing ? 0.155 : 0.128) * near;
      plane.style.width = `${size}px`;
      plane.style.setProperty('--body', body);
      plane.style.setProperty('--wing', wing);
      plane.classList.toggle('towing', towing);
      const towed = towing ? (letter(plane, phrases[Math.floor(Math.random() * phrases.length)]) * size) / 120 : 0;
      const { far, back, frames } = plot(width, height, size, towed, towing && width < 768 ? clearing() : null);
      plane.classList.toggle('back', back);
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
        /* flying the other way the whole plane is mirrored, so the words are turned back around */
        .back .cloth text { transform: scaleX(-1); transform-box: fill-box; transform-origin: center; }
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
