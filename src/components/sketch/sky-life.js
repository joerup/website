import { useEffect, useRef } from 'react';
import { flyers } from './flyers';
import { useSeason } from './seasons';

// Passing through the open sky: a small flock of birds by day, a shooting star now and then at night, and at Christmas and Halloween a rarer visitor (flyers.js)
const between = (low, high) => low + Math.random() * (high - low);
// a loose V, the leader first: [how far behind, how far to the side, size]
const flock = [[0, 0, 1], [-25, -13, 0.9], [-29, 14, 0.94], [-54, -24, 0.84], [-60, 29, 0.88]];

// Sends things across the sky one at a time. `stop` calls them all back.
const passing = () => {
  const timers = {};
  const going = {};
  return {
    // moves something once, then waits a while before the next time
    pass: (name, element, wait, when, plan, first = [3000, 9000]) => {
      const next = () => { timers[name] = setTimeout(go, between(...wait)); };
      const go = () => {
        // look again soon after nightfall or sunrise
        if (!when()) { timers[name] = setTimeout(go, 3000); return; }
        const [frames, options] = plan(window.innerWidth, window.innerHeight);
        element.style.visibility = 'visible';
        going[name] = element.animate(frames, options);
        going[name].onfinish = () => { element.style.visibility = 'hidden'; next(); };
      };
      timers[name] = setTimeout(go, between(...first));
    },
    stop: () => {
      Object.values(timers).forEach(clearTimeout);
      Object.values(going).forEach((one) => one.cancel());
    },
  };
};

// The holiday's visitor, only at night. It crosses in front of the moon, if that's up.
function Flyer({ name }) {
  const { Drawing, size: [share, least], seconds } = flyers[name];
  const flyer = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const element = flyer.current;
    const town = element.closest('.town');
    const { pass, stop } = passing();
    pass('flyer', element, [40000, 80000], () => town.classList.contains('night'), (width, height) => {
      const wide = width >= 768;
      const own = element.offsetWidth;
      const back = Math.random() < 0.5;
      const sky = element.parentElement.getBoundingClientRect();
      const moon = town.querySelector('.moon');
      const box = moon.getBoundingClientRect();
      const [moonX, moonY] = [box.left + box.width / 2 - sky.left, box.top + box.height / 2 - sky.top];
      const up = moon.style.visibility !== 'hidden' && moonX > 0 && moonX < width && moonY > 20 && moonY < height * 0.6;
      const [x, y] = up ? [back ? width - moonX : moonX, moonY] : [width / 2, height * between(0.12, 0.22)];
      const frames = Array.from({ length: 25 }, (_, i) => {
        const along = -own + ((width + own * 2) * i) / 24;
        const away = (along - x) / width;
        const rise = (away * away * 0.1 - away * 0.09) * height;
        const tilt = away * 7 - 4;
        return { transform: `translate(${(back ? width - along : along).toFixed(1)}px, ${(y + rise).toFixed(1)}px) scaleX(${back ? -1 : 1}) rotate(${tilt.toFixed(2)}deg)` };
      });
      return [frames, { duration: between(...seconds) * 1000 * (wide ? 1 : 0.6) }];
    }, [5000, 10000]);
    return stop;
  }, [seconds]);
  return <div ref={flyer} className="flyer" style={{ width: `max(${least}px, ${share * 100}vmin)` }}><Drawing /></div>;
}

export default function SkyLife() {
  const sky = useRef(null);
  const { flyer } = useSeason();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const [birds, star] = ['.birds', '.shooting-star'].map((name) => sky.current.querySelector(name));
    const town = sky.current.closest('.town');
    const isNight = () => town.classList.contains('night');
    const { pass, stop } = passing();
    pass('birds', birds, [25000, 50000], () => !isNight(), (width, height) => {
      const back = Math.random() < 0.5;
      const y = height * (width >= 768 ? between(0.24, 0.42) : between(0.44, 0.6));
      const spot = (x, rise) => `translate(${(back ? width - x : x).toFixed(0)}px, ${(y + rise * height).toFixed(0)}px) scaleX(${back ? -1 : 1})`;
      const rise = between(-0.07, 0.05);
      return [[{ transform: spot(-30, 0) }, { transform: spot(width * 0.5, rise * 0.7) }, { transform: spot(width + 130, rise) }], { duration: between(20000, 30000) }];
    });
    pass('star', star, [15000, 40000], isNight, (width, height) => {
      const back = Math.random() < 0.5;
      const [x, y] = [width * (back ? between(0.45, 0.95) : between(0.05, 0.55)), height * between(0.04, 0.32)];
      const angle = between(18, 34) * (Math.PI / 180);
      const far = Math.min(width * 0.45, height * 0.42);
      const spot = (t) => `translate(${(x + (back ? -1 : 1) * Math.cos(angle) * far * t).toFixed(0)}px, ${(y + Math.sin(angle) * far * t).toFixed(0)}px) rotate(${((back ? Math.PI - angle : angle) * 180) / Math.PI}deg)`;
      return [
        [{ transform: `${spot(0)} scaleX(0.1)`, opacity: 0 }, { transform: `${spot(0.3)} scaleX(1)`, opacity: 1, offset: 0.3 }, { transform: `${spot(1)} scaleX(0.6)`, opacity: 0 }],
        { duration: between(800, 1200), easing: 'ease-out' },
      ];
    });
    return stop;
  }, []);
  return (
    <div ref={sky} className="sky-life" aria-hidden="true">
      <div className="shooting-star" />
      {flyer && <Flyer key={flyer} name={flyer} />}
      {/* moves as you scroll, unlike the shooting star */}
      <div className="flock"><div className="birds">
        <svg viewBox="-80 -40 100 80" fill="none" stroke="#46536f" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">
          {flock.map(([x, y, size], i) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
              <path className="wings" style={{ animationDelay: `${-i * 0.23}s`, animationDuration: `${0.62 + (i % 3) * 0.07}s` }} d="M-10 -4 Q-5 -9 0 0 Q5 -9 10 -4" />
            </g>
          ))}
        </svg>
      </div></div>
      <style jsx global>{`
        .sky-life { position: absolute; inset: 0 0 auto; height: var(--sky-height); overflow: hidden; pointer-events: none; }
        @media (min-width: 768px) { .sky-life { position: fixed; inset: 0; height: auto; } }
        .flock { position: absolute; inset: 0; will-change: transform; }
        .birds, .shooting-star, .flyer { position: absolute; left: 0; top: 0; visibility: hidden; will-change: transform; }
        .birds svg { position: absolute; right: 0; top: 0; width: max(62px, 9.3vmin); transform: translateY(-50%); overflow: visible; opacity: calc(1 - var(--dark, 0) * 1.5); }
        /* centered on the point it's sent through */
        .flyer svg { display: block; width: 100%; margin-left: -50%; transform: translateY(-50%); overflow: visible; fill: #0c1330; stroke: #0c1330; stroke-width: 1.5px; stroke-linecap: round; stroke-linejoin: round; }
        .flyer { transform-origin: 0 0; }
        .wings { transform-origin: 0 0; animation: flap 0.65s ease-in-out infinite alternate; }
        @keyframes flap { from { transform: scaleY(1.1); } to { transform: scaleY(-0.55); } }
        /* its head is at the front, with the tail fading out behind */
        .shooting-star::before { content: ''; position: absolute; right: 0; top: -1.5px; width: max(80px, 17vmin); height: 3px; border-radius: 3px; background: linear-gradient(to right, transparent, rgba(255, 248, 220, 0.55) 70%, #fffdf2); }
      `}</style>
    </div>
  );
}
