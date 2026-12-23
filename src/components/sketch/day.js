import { useEffect, useLayoutEffect, useRef } from 'react';
import Clouds from './clouds';
import { showDate } from './date-display';
import { seasons } from './seasons';
import Stars from './stars';

// --- the time of day: where the sun and moon are, and how the light falls on the town

const hour = 3600000;
const speed = (2 * hour) / 1000; // while the clock is held down: two hours a second
const jump = hour / 6; // it only ever lands a multiple of this from the true time: as often as the train comes (train.js), so the train can't be hurried, and carries on as it was while the hours fly by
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
  '--sky-top': ['#101a3c', '#2c3872', '#5578bd', '#2f86d0'],
  '--sky-middle': ['#1d2b59', '#7a5a98', '#cf7f98', '#55a6e0'],
  '--sky-low': ['#36477f', '#ec8f74', '#ffc487', '#b4e0f5'],
  '--hill': ['#2c3b69', '#5c5691', '#a094c4', '#93b7da'],
  '--snow': ['#596a9f', '#ad8fb4', '#f8d2c0', '#e6f1f8'],
  // snow on the roofs and bushes: bluer in the dark, since what it's on is dimmed too. Then the shading on the ground
  '--snowfall': ['#b4caff', '#e3d6f5', '#fff2ec', '#fbfdff'],
  '--drift': ['#38487a', '#6d6b9d', '#cfbfcf', '#c4d6e8'],
  '--cloud': ['#8f9cc9', '#d3a9bd', '#ffe3d0', '#ffffff'],
  '--cloud-shade': ['#6f7dae', '#a583a8', '#f0b9a8', '#d5e6f3'],
  '--sun': ['#ff8a4a', '#ff8a4a', '#ffab4d', '#ffd84f'],
};
// How dark (--dark) it has to be for what belongs to the night: after the colors of dusk have gone, and until they're back at dawn
export const darkest = 0.7;
export const properlyDark = (town) => town.style.getPropertyValue('--dark') > darkest;

const clamp = (n) => Math.min(1, Math.max(0, n));
const blend = (stops, height) => {
  const i = height <= heights[1] ? 0 : height <= heights[2] ? 1 : 2;
  const t = clamp((height - heights[i]) / (heights[i + 1] - heights[i]));
  const part = (color, n) => parseInt(color.slice(1 + n * 2, 3 + n * 2), 16);
  return `rgb(${[0, 1, 2].map((n) => Math.round(part(stops[i], n) + (part(stops[i + 1], n) - part(stops[i], n)) * t)).join(' ')})`;
};

// how far the sun is through the day, and the moon through the night; below 0 or above 1 is under the horizon
const orbits = (date) => {
  const [rise, set] = sunTimes(date);
  const now = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  const day = set - rise;
  const wrap = (hours) => ((hours % 24) + 24) % 24;
  const early = (hours, length) => (hours > (24 + length) / 2 ? hours - 24 : hours);
  const sun = early(wrap(now - rise), day) / day;
  const moon = early(wrap(now - set), 24 - day) / (24 - day);
  return [sun, moon];
};

// The stars go around with the moon: half a turn from sunset to sunrise, and the other half, unseen, by day.
const turnStars = (root, ms) => {
  const [sun, moon] = orbits(local(ms));
  const turn = moon >= 0 && moon <= 1 ? moon : 1 + sun;
  root.querySelector('.stars').turn(turn * Math.PI);
};

const light = (root, ms) => {
  const [sun, moon] = orbits(local(ms));
  const height = sun >= 0 && sun <= 1 ? Math.sin(sun * Math.PI) : -Math.sin(clamp(moon) * Math.PI);

  // from beyond the left edge, over the town and down beyond the right one, around the same point as the stars
  [['.sun', sun], ['.moon', moon]].forEach(([name, along]) => {
    const { style } = root.querySelector(name);
    style.visibility = along > -0.12 && along < 1.12 ? 'visible' : 'hidden';
    style.setProperty('--cos', Math.cos(clamp(along) * Math.PI).toFixed(5));
    style.setProperty('--sin', Math.sin(along * Math.PI).toFixed(5));
  });
  root.querySelector('.moon-lit').setAttribute('d', litMoon(moonPhase(ms)));

  const dark = clamp((0.12 - height) / 0.4);
  const golden = clamp(1 - Math.abs(height - 0.03) / 0.22);
  const { far, near } = seasons[root.dataset.season].ground;
  Object.entries({ ...colors, '--grass-far': far, '--grass-near': near }).forEach(([name, stops]) => root.style.setProperty(name, blend(stops, height)));
  root.style.setProperty('--dark', dark.toFixed(3));
  const dim = (most) => (dark || golden ? `brightness(${(1 - most * dark).toFixed(3)}) saturate(${(1 - 0.25 * dark).toFixed(3)}) sepia(${(0.22 * golden).toFixed(3)})` : 'none');
  root.style.setProperty('--dim', dim(0.56));
  root.style.setProperty('--dim-less', dim(0.1));
  root.style.setProperty('--dim-least', dim(0.28));
  root.style.setProperty('--dim-sign', dim(0.36));
  root.classList.toggle('night', height < 0.04);
};

// before the page is next drawn, so that the ground changes together with everything on it (there's no page to draw on the server)
const useBeforeDrawing = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const useSeasonChange = (change, holiday) => useBeforeDrawing(() => { change(); }, [holiday]); // eslint-disable-line react-hooks/exhaustive-deps

// Keeps the town at the visitor's time, or ahead of it once the clock tower's face has been held down.
// Everything is set directly on the page, since it changes with every frame while the hours fly by.
export const useDay = (town, holiday) => {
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
      turnStars(root, ms);
      root.querySelector('.train').keepTime?.(((wall(Date.now()) % 86400) + 86400) % 86400);
      if (Math.floor(ms / 60000) === minute) return;
      minute = Math.floor(ms / 60000);
      light(root, ms);
      showDate(root, local(ms));
    };
    const tick = () => {
      show(Date.now() + away);
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    const say = (ahead, note = '') => {
      root.querySelector('.clock-says').textContent = local(Date.now() + ahead).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + note;
    };
    // moves the time with every frame, until `next` says it's done
    const fly = (next) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      root.classList.add('flying');
      const start = performance.now();
      const step = (now) => {
        const before = away;
        const done = next(Math.max(0, now - start));
        root.querySelector('.clouds').blow?.(away - before);
        show(Date.now() + away);
        if (!done) frame = requestAnimationFrame(step);
        else { root.classList.remove('flying'); tick(); }
      };
      frame = requestAnimationFrame(step);
    };
    clock.current = {
      relight: () => light(root, Date.now() + away),
      run: () => {
        const from = away;
        fly((passed) => { away = from + passed * speed; return false; });
      },
      stop: () => {
        const from = away;
        const to = Math.ceil(from / jump) * jump;
        fly((passed) => { away = Math.min(to, from + passed * speed); return away === to; });
        say(to);
      },
      // the short way around, without going back through every day that was passed
      reset: () => {
        const from = away - Math.round(away / (24 * hour)) * 24 * hour;
        const length = still.matches ? 0 : 500 + (Math.abs(from) / hour) * 100;
        fly((passed) => {
          const t = length && from ? clamp(passed / length) : 1;
          away = from * (t < 0.5 ? 1 - 2 * t * t : 2 * (1 - t) ** 2);
          return t === 1;
        });
        say(0, from ? ', back to the current time' : ', the current time');
      },
    };
    tick();
    root.offsetWidth; // eslint-disable-line no-unused-expressions -- so that the light is already right when things start to fade
    root.classList.add('told');
    root.style.backgroundColor = '';
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  }, [town]);
  // the ground changes with the season
  useSeasonChange(() => clock.current?.relight(), holiday);
  return { onRun: () => clock.current.run(), onStop: () => clock.current.stop(), onReset: () => clock.current.reset() };
};

// Just the light, for a page without the town's clocks
export const useLight = (page, holiday) => {
  useEffect(() => {
    const show = () => { turnStars(page.current, Date.now()); light(page.current, Date.now()); };
    show();
    const timer = setInterval(show, 20000);
    return () => clearInterval(timer);
  }, [page]);
  useSeasonChange(() => light(page.current, Date.now()), holiday);
};

// --- the sky itself, behind everything
export default function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <Stars />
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
      <Clouds />
      <style jsx global>{`
        /* The sun, moon and stars all go around one point, down behind the town: --earth, at the middle of the screen. The sun and moon
           pass --zenith at the top and are out of sight beyond the sides as they rise and set (--wide), however tall that makes their path (--tall). */
        .sky { position: absolute; inset: 0 0 auto; height: var(--sky-height); overflow: hidden; pointer-events: none; --zenith: calc(var(--cluster) - 28px); --wide: calc(50vw + 8vmin); --tall: calc(var(--start) + 58px + 6.5vmin + 13vw + 10vh - var(--zenith)); --earth: calc(var(--zenith) + var(--tall)); --drop: 0px; background: linear-gradient(var(--sky-top, #2f86d0), var(--sky-middle, #55a6e0) 40vh, var(--sky-low, #b4e0f5) 80vh); }
        .orbit { position: absolute; visibility: hidden; left: calc(50% - var(--wide)); top: calc(var(--zenith) + var(--drop)); width: calc(2 * var(--wide)); height: var(--tall); }
        .stars { position: absolute; left: 0; top: 0; width: 100%; height: calc(100% + var(--drop)); opacity: calc(var(--dark, 0) * 1.6 - 0.6); will-change: transform; }
        /* --low is 1 when the page opens and 0 once the town is in view: they all move up with the name, which the sun and moon pass over */
        .orb, .stars { --low: 0; }
        .stars { transform: translateY(calc((var(--low) - 1) * var(--drop))); }
        .orb { position: absolute; visibility: hidden; width: 13vmin; height: 13vmin; border-radius: 50%; left: calc(50% - var(--wide) * var(--cos, 0)); top: calc(var(--earth) - var(--tall) * var(--sin, 1)); transform: translate(-50%, calc(-50% + var(--low) * var(--drop))); will-change: transform; }
        .sun { background: var(--sun, #ffd84f); }
        .sun { box-shadow: 0 0 9vmin 3vmin rgba(255, 238, 170, 0.75); }
        .moon { width: 11vmin; height: 11vmin; box-shadow: 0 0 10vmin 2vmin rgba(200, 215, 255, 0.35); }
        /* on a phone the sun and moon cross above the name instead, in a shallow arc of their own, away from the balloons */
        @media (max-width: 767.98px) {
          .orb { --zenith: calc(40px + var(--room) * 0.25); --tall: 26px; --earth: calc(var(--zenith) + var(--tall)); width: 12vmin; height: 12vmin; }
          .moon { width: 10.5vmin; height: 10.5vmin; }
        }
        @media (min-width: 768px) {
          .sky { position: fixed; inset: 0; height: auto; --zenith: -11vh; --tall: max(92vh, var(--wide)); --drop: 19vh; }
          .orb { width: 10vmin; height: 10vmin; }
          .moon { width: 8.5vmin; height: 8.5vmin; }
        }
        
      `}</style>
    </div>
  );
}
