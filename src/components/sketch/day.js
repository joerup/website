import { useEffect, useRef } from 'react';

// --- the time of day: where the sun and moon are, and how the light falls on the town

const hour = 3600000;
const speed = (2 * hour) / 1000; // while the clock is held down: two hours a second
const radians = Math.PI / 180;

// The visitor's own time, as their device tells it; San Francisco's if it doesn't know its time zone.
const local = (ms) => {
  const date = new Date(ms);
  if (Intl.DateTimeFormat().resolvedOptions().timeZone) return date;
  return new Date(date.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
};

// Sunrise and sunset, in hours. Asking for a visitor's location would be too much, so this is the length of the day
// at San Francisco's latitude on this date, an hour later while the clocks are forward.
const sunTimes = (date) => {
  const year = date.getFullYear();
  const dayOfYear = (date - new Date(year, 0, 1)) / (24 * hour);
  const tilt = -23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365.25);
  const half = Math.acos(-Math.tan(37.8 * radians) * Math.tan(tilt * radians)) / radians / 15 + 0.07;
  const winter = Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
  const noon = 12 + (winter - date.getTimezoneOffset()) / 60;
  return [noon - half, noon + half];
};

// How far the moon is through its month: 0 new, 0.25 first quarter, 0.5 full. From its mean motion since 2000
// with the largest corrections, which is right to within an hour or two.
export const moonPhase = (ms) => {
  const days = (ms - Date.UTC(2000, 0, 1, 12)) / (24 * hour);
  const sin = (degrees) => Math.sin(degrees * radians);
  const apart = 297.85 + 12.19074912 * days;
  const moon = 134.96 + 13.06499295 * days;
  const sun = 357.53 + 0.98560028 * days;
  const angle = apart + 6.289 * sin(moon) - 2.1 * sin(sun) + 1.274 * sin(2 * apart - moon) + 0.658 * sin(2 * apart);
  return (((angle / 360) % 1) + 1) % 1;
};

// the sunlit part of a moon of radius 40: its outer edge, then back along the line between light and dark
const litMoon = (phase) => {
  const waxing = phase < 0.5;
  const bend = Math.cos(phase * 2 * Math.PI);
  return `M0 -40 A40 40 0 0 ${waxing ? 1 : 0} 0 40 A${(40 * Math.abs(bend)).toFixed(2)} 40 0 0 ${waxing === bend > 0 ? 0 : 1} 0 -40Z`;
};

// Colors by the height of the sun: deep night, dusk, sunset, day
const heights = [-0.3, -0.1, 0.03, 0.3];
const colors = {
  '--sky-top': ['#101a3c', '#2c3872', '#7d9ad0', '#a9dcf3'],
  '--sky-middle': ['#1d2b59', '#7a5a98', '#ecb0ab', '#c4e7f4'],
  '--sky-low': ['#36477f', '#ec8f74', '#ffcf8e', '#dff2f5'],
  '--hill': ['#2c3b69', '#5c5691', '#a9a0c9', '#b3cbe0'],
  '--snow': ['#596a9f', '#ad8fb4', '#f8d2c0', '#e6f1f8'],
  '--grass-far': ['#2d5a50', '#4f7360', '#a9c477', '#a5d687'],
  '--grass-near': ['#214840', '#3f6250', '#8eb265', '#8cc872'],
  '--sun': ['#ff8a4a', '#ff8a4a', '#ffab4d', '#ffd84f'],
};
const clamp = (n) => Math.min(1, Math.max(0, n));
const blend = (stops, height) => {
  const i = height <= heights[1] ? 0 : height <= heights[2] ? 1 : 2;
  const t = clamp((height - heights[i]) / (heights[i + 1] - heights[i]));
  const part = (color, n) => parseInt(color.slice(1 + n * 2, 3 + n * 2), 16);
  return `rgb(${[0, 1, 2].map((n) => Math.round(part(stops[i], n) + (part(stops[i + 1], n) - part(stops[i], n)) * t)).join(' ')})`;
};

const light = (root, ms) => {
  const date = local(ms);
  const [rise, set] = sunTimes(date);
  const now = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  const day = set - rise;
  // how far through the day, then how far through the night; below 0 or above 1 is under the horizon
  const wrap = (hours) => ((hours % 24) + 24) % 24;
  const early = (hours, length) => (hours > (24 + length) / 2 ? hours - 24 : hours);
  const sun = early(wrap(now - rise), day) / day;
  const moon = early(wrap(now - set), 24 - day) / (24 - day);
  const height = sun >= 0 && sun <= 1 ? Math.sin(sun * Math.PI) : -Math.sin(clamp(moon) * Math.PI);

  // left to right along an arc, highest in the middle
  [['.sun', sun], ['.moon', moon]].forEach(([name, along]) => {
    const { style } = root.querySelector(name);
    style.visibility = along > -0.12 && along < 1.12 ? 'visible' : 'hidden';
    style.setProperty('--across', (50 - 46 * Math.cos(along * Math.PI)).toFixed(2));
    style.setProperty('--up', Math.sin(along * Math.PI).toFixed(4));
  });
  root.querySelector('.moon-lit').setAttribute('d', litMoon(moonPhase(ms)));

  const dark = clamp((0.12 - height) / 0.4);
  const golden = clamp(1 - Math.abs(height - 0.03) / 0.22);
  Object.entries(colors).forEach(([name, stops]) => root.style.setProperty(name, blend(stops, height)));
  root.style.setProperty('--dark', dark.toFixed(3));
  const dim = (most) => (dark || golden ? `brightness(${(1 - most * dark).toFixed(3)}) saturate(${(1 - 0.25 * dark).toFixed(3)}) sepia(${(0.22 * golden).toFixed(3)})` : 'none');
  root.style.setProperty('--dim', dim(0.56));
  root.style.setProperty('--dim-less', dim(0.1));
  root.style.setProperty('--dim-least', dim(0.28));
  root.style.setProperty('--dim-sign', dim(0.36));
  root.classList.toggle('night', height < 0.04);
};

// Keeps the town at the visitor's time, or ahead of it once the clock tower's face has been held down.
// Everything is set directly on the page, since it changes with every frame while the hours fly by.
export const useDay = (town) => {
  const clock = useRef(null);
  useEffect(() => {
    const root = town.current;
    const hands = [...root.querySelectorAll('.hand')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wall = (ms) => { const date = local(ms); return (date - date.getTimezoneOffset() * 60000) / 1000; };
    // counted from the first midnight, so that the hands never have to wind back
    const midnight = Math.floor(wall(Date.now()) / 86400) * 86400;
    let away = 0; // from the true time, in milliseconds
    let minute;
    let timer;
    let frame;
    const show = (ms) => {
      const seconds = wall(ms) - midnight;
      [seconds / 120, seconds / 10, Math.floor(seconds) * 6].forEach((angle, i) => { hands[i].style.transform = `rotate(${angle}deg)`; });
      if (Math.floor(ms / 60000) === minute) return;
      minute = Math.floor(ms / 60000);
      light(root, ms);
    };
    const tick = () => {
      show(Date.now() + away);
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    const say = (note = '') => {
      const now = note ? Date.now() : Date.now() + away;
      root.querySelector('.clock-says').textContent = local(now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + note;
    };
    // moves the time with every frame, until `next` says it's done
    const fly = (next) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      root.classList.add('flying');
      const start = performance.now();
      const step = (now) => {
        const done = next(Math.max(0, now - start));
        show(Date.now() + away);
        if (!done) frame = requestAnimationFrame(step);
        else { root.classList.remove('flying'); tick(); }
      };
      frame = requestAnimationFrame(step);
    };
    clock.current = {
      run: () => {
        const from = away;
        fly((passed) => { away = from + passed * speed; return false; });
      },
      stop: () => { fly(() => true); say(); },
      // the short way around, without going back through every day that was passed
      reset: () => {
        const from = away - Math.round(away / (24 * hour)) * 24 * hour;
        const length = still.matches ? 0 : 500 + (Math.abs(from) / hour) * 100;
        fly((passed) => {
          const t = length && from ? clamp(passed / length) : 1;
          away = from * (t < 0.5 ? 1 - 2 * t * t : 2 * (1 - t) ** 2);
          return t === 1;
        });
        say(from ? ', back to the current time' : ', the current time');
      },
    };
    tick();
    root.classList.add('told');
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  }, [town]);
  return { onRun: () => clock.current.run(), onStop: () => clock.current.stop(), onReset: () => clock.current.reset() };
};

// --- the sky itself, behind everything
const random = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const stars = Array.from({ length: 90 }, (_, i) => ({
  x: (random(i + 1) * 100).toFixed(1),
  y: (random(i + 200) ** 1.3 * 68).toFixed(1),
  r: (0.7 + random(i + 400) ** 3 * 1.5).toFixed(1),
}));

export default function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="stars" width="100%" height="100%" fill="#fff8dc">
        {stars.map(({ x, y, r }, i) => <circle key={i} className={i % 4 ? undefined : 'twinkle'} style={i % 4 ? undefined : { animationDelay: `${-(i % 7)}s` }} cx={`${x}%`} cy={`${y}%`} r={r} />)}
      </svg>
      <div className="orb sun" />
      <div className="orb moon">
        <svg viewBox="-40 -40 80 80" className="block w-full overflow-visible">
          <circle r="40" fill="#4a5a92" style={{ opacity: 'var(--dark, 0)' }} />
          <clipPath id="moon-lit"><path className="moon-lit" d={litMoon(0.5)} /></clipPath>
          <g clipPath="url(#moon-lit)">
            <circle r="41" fill="#fff4d2" />
            <g fill="#ead9ae"><circle cx="-13" cy="-13" r="9" /><circle cx="14" cy="6" r="11" /><circle cx="-10" cy="19" r="6" /><circle cx="17" cy="-19" r="5" /><circle cx="-26" cy="5" r="4" /></g>
          </g>
        </svg>
      </div>
      <style jsx global>{`
        /* the horizon is where the sun and moon are just hidden by the lowest dip between the mountains, so they're never both up */
        .sky { position: absolute; inset: 0 0 auto; height: var(--sky-height); overflow: hidden; pointer-events: none; --horizon: calc(var(--start) + 58px + 6.5vmin + 13vw); --zenith: calc(28vw + 265px); background: linear-gradient(var(--sky-top, #a9dcf3), var(--sky-middle, #c4e7f4) 40vh, var(--sky-low, #dff2f5) 80vh); }
        .stars { position: absolute; inset: 0; opacity: calc(var(--dark, 0) * 1.6 - 0.6); }
        .twinkle { animation: twinkle 3.5s ease-in-out infinite alternate; }
        @keyframes twinkle { from { opacity: 0.25; } }
        /* --low is 1 when the page opens and 0 once the town is in view. Near the horizon they move as far as the mountains do,
           so whichever is down stays hidden behind them; the higher they are the less they move, so they peak above the name */
        .orb { position: absolute; visibility: hidden; width: 13vmin; height: 13vmin; border-radius: 50%; left: calc(var(--across, 50) * 1%); top: calc(var(--horizon) - (var(--horizon) - var(--zenith)) * var(--up, 1)); --low: 0; transform: translate(-50%, calc(-50% + var(--low) * (30vh - 20vh * var(--up, 1)))); will-change: transform; }
        .sun { background: var(--sun, #ffd84f); }
        .sun { box-shadow: 0 0 9vmin 3vmin rgba(255, 238, 170, 0.75); }
        .moon { width: 11vmin; height: 11vmin; box-shadow: 0 0 10vmin 2vmin rgba(200, 215, 255, 0.35); }
        @media (min-width: 768px) {
          .sky { position: fixed; inset: 0; height: auto; --horizon: 54vh; --zenith: 7vh; }
          .orb { width: 10vmin; height: 10vmin; }
          .moon { width: 8.5vmin; height: 8.5vmin; }
        }
        @media (prefers-reduced-motion: reduce) { .twinkle { animation: none; } }
      `}</style>
    </div>
  );
}
