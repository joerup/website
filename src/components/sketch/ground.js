import { onPath } from './cobbles';
import { useSeason } from './seasons';

// What's on the grass: snow in winter, the last patches of it for Valentine's Day, then clovers for St. Patrick's Day, and as many fallen leaves in the fall. Under the paths, so nothing covers them.
const random = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Scattered evenly over an area: one somewhere in each square of a grid, except a few. [x, y, a number of its own from 0 to 1]
const scatter = ([left, right, top, bottom], [stepX, stepY], seed, share) => {
  const found = [];
  for (let y = top, n = seed; y < bottom; y += stepY) {
    for (let x = left; x < right; x += stepX, n += 1) {
      if (random(n) < share) found.push([Math.round(x + random(n + 0.3) * stepX), Math.round(y + random(n + 0.6) * stepY), random(n + 0.9)]);
    }
  }
  return found;
};
// Measured in the scene's own units: 1200 x 675 and beyond on every side, or 400 x 1500 on a phone, where only the gaps between buildings show
const wide = (step, seed, share, room) => scatter([-1700, 2900, 512, 728], step, seed, share).filter(([x, y]) => !onPath([x, y], room));
const tall = (step, seed, share) => [[8, 392, 532, 606], [8, 392, 1026, 1090], [8, 392, 1462, 1496]].flatMap((area, i) => scatter(area, step, seed + i * 500, share));
const places = { desktop: [wide([88, 44], 1, 0.5, 13), wide([210, 62], 900, 0.75, 0)], phone: [tall([74, 30], 40, 0.5), tall([150, 34], 80, 0.8)] };

// small and plain, with no outlines, so that they're only noticed up close
const Clover = () => [0, 120, 240].map((a) => <path key={a} transform={`scale(1 0.82) rotate(${a})`} d="M0 0 C-7 -3 -6 -9 -3 -9 C-1 -9 0 -8 0 -7 C0 -8 1 -9 3 -9 C6 -9 7 -3 0 0Z" fill="#6fae66" />);
const Leaf = ({ fill }) => <><path d="M-7 1.500 C-5 -4 2 -5.500 8 -2 C5 3 -2 5 -7 1.500Z" fill={fill} /><path d="M-10 3 L3 -1" fill="none" stroke="#8a7440" strokeOpacity="0.55" strokeWidth="1" /></>;
// a patch of old snow, not quite melted
const patch = `M${Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  const w = 1 + Math.sin(a * 3 + 1) * 0.12 + Math.sin(a * 5) * 0.09;
  return `${(Math.cos(a) * 52 * w).toFixed(1)} ${(Math.sin(a) * 11 * w).toFixed(1)}`;
}).join('L')}Z`;

const Scattered = ({ size, className, places: [small, big] }) => {
  const { clovers, fallen, snow } = useSeason();
  if (!clovers && !fallen && !snow) return null;
  const put = ([x, y, own], scale, turn = 0) => `translate(${x} ${y}) rotate(${(turn * (own * 2 - 1)).toFixed(0)}) scale(${(own > 0.5 ? scale : -scale).toFixed(2)} ${scale.toFixed(2)})`;
  return (
    <svg viewBox={`0 0 ${size}`} className={`${snow === 'deep' ? '' : 'dims'} w-full overflow-visible ${className}`} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {snow === 'patches' && big.map((at) => <g key={at.join(' ')} transform={put(at, 0.7 + at[2] * 0.75)}><path d={patch} transform="translate(0 2.500)" fill="#7f9c72" opacity="0.55" /><path d={patch} fill="var(--snowfall, #fbfdff)" /></g>)}
      {snow === 'deep' && big.map((at) => <path key={at.join(' ')} transform={put(at, 0.8 + at[2] * 0.6)} d="M-46 3 Q-14 -9 18 0 Q34 4 48 1" fill="none" stroke="var(--drift, #c4d6e8)" strokeWidth="3.500" />)}
      {clovers && small.map((at) => <g key={at.join(' ')} transform={put(at, 0.8 + (((at[2] * 7) % 1) * 0.35), 8)}><Clover /></g>)}
      {fallen && small.map((at, i) => <g key={at.join(' ')} transform={put(at, 0.8 + (((at[2] * 7) % 1) * 0.35), 40)}><Leaf fill={fallen[i % fallen.length]} /></g>)}
    </svg>
  );
};

export default function Ground() {
  return (
    <>
      <Scattered size="1200 675" className="hidden md:block" places={places.desktop} />
      <Scattered size="400 1500" className="block md:hidden" places={places.phone} />
    </>
  );
}
