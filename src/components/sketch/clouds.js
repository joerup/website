import { useEffect, useRef, useState } from 'react';

// Clouds drifting by, above and below the name but never across it. The weather is different on every visit.
const shapes = [
  { size: [160, 70], puffs: [[30, 48, 18], [58, 32, 25], [92, 36, 27], [124, 48, 19]], base: [14, 44, 132, 23] },
  { size: [120, 56], puffs: [[26, 38, 15], [54, 27, 22], [86, 36, 18]], base: [12, 34, 94, 19] },
  { size: [190, 66], puffs: [[28, 48, 15], [56, 36, 21], [90, 28, 25], [126, 36, 21], [158, 49, 14]], base: [14, 42, 160, 21] },
];

const most = 4;
const between = (from, to) => from + Math.random() * (to - from);

// Anything from a clear sky to `most` clouds, all equally likely.
// size: percent of the screen's shorter side, across. y: percent of the screen's height as the page opens. my: on a phone,
// pixels from the top of the sky for the high ones, and from the top of the balloons for the low ones.
const weather = () => {
  const count = Math.floor(Math.random() * (most + 1));
  const first = Math.floor(Math.random() * 2);
  const shift = Math.random();
  return Array.from({ length: count }, (_, i) => {
    const high = i % 2 === first;
    const shape = Math.floor(Math.random() * shapes.length);
    const size = between(13, 26);
    const [w, h] = shapes[shape].size;
    return {
      high,
      shape,
      size,
      y: high ? between(1, 20 - (size * h) / w) : between(49, 55),
      my: high ? between(4, 16) : between(-45, 135),
      seconds: between(200, 300),
      at: (shift + (i + between(0, 0.8)) / count) % 1, // spread across the sky
    };
  });
};

const Shape = ({ puffs, base: [x, y, w, h] }) => (
  <>
    {puffs.map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} />)}
    <rect x={x} y={y} width={w} height={h} rx={h / 2} />
  </>
);

export default function Clouds() {
  const [clouds, setClouds] = useState([]);
  const sky = useRef(null);
  useEffect(() => setClouds(weather()), []);
  // While the hours fly by (see day.js) the clouds do too, 60 times as fast as they drift.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = sky.current;
    el.blow = (passed) => {
      el.querySelectorAll('.cloud').forEach((cloud) => {
        const drift = cloud.getAnimations().find(({ animationName }) => animationName === 'drift');
        if (drift) drift.currentTime += passed / 120;
      });
    };
  }, []);
  return (
    <div ref={sky} className="clouds">
      {clouds.map(({ high, shape, y, my, size, seconds, at }, i) => {
        const [w, h] = shapes[shape].size;
        return (
          <svg key={i} viewBox={`0 0 ${w} ${h}`} className={`cloud ${high ? 'high' : ''}`} style={{ '--y': `${y}vh`, '--my': `${my}px`, '--size': size, '--seconds': `${seconds}s`, '--at': `${-at * seconds}s` }}>
            <clipPath id={`cloud-${i}`}><Shape {...shapes[shape]} /></clipPath>
            <g fill="var(--cloud-shade, #d5e6f3)"><Shape {...shapes[shape]} /></g>
            <g clipPath={`url(#cloud-${i})`}><g fill="var(--cloud, #fff)" transform="translate(-3 -7)"><Shape {...shapes[shape]} /></g></g>
          </svg>
        );
      })}
      <style jsx global>{`
        .clouds { --low: 0; position: absolute; inset: 0; transform: translateY(calc((var(--low) - 1) * var(--drop))); will-change: transform; }
        .cloud { position: absolute; left: 0; top: calc(var(--cluster) + var(--my)); width: calc(var(--size) * 1.5vmin); opacity: calc(0.9 - 0.55 * var(--dark, 0)); animation: drift var(--seconds) linear var(--at) infinite, appear 1.5s; }
        /* there's only a sliver of sky above the name on a phone */
        .cloud.high { top: var(--my); width: calc(var(--size) * 1vmin); }
        @keyframes drift { from { transform: translateX(-100%); } to { transform: translateX(100vw); } }
        @media (min-width: 768px) {
          .cloud, .cloud.high { width: calc(var(--size) * 1vmin); }
          .cloud.high { top: var(--y); }
          /* the taller the window, the lower the name (see .intro) */
          .cloud { top: calc(var(--y) + 0.7 * max(0px, (100vh - 51.75vw) / 2 - 7.75vh)); }
        }
        @media (prefers-reduced-motion: reduce) { .cloud { animation-play-state: paused; } }
      `}</style>
    </div>
  );
}
