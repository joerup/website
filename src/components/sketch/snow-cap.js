import { useSeason } from './seasons';

// Snow lying along the top of something in deep winter. on: the points along that edge, from left to right; deep: how thick it is.
export default function SnowCap({ on, deep = 10, line = 4, ink = '#352a45' }) {
  if (useSeason().snow !== 'deep') return null;
  const [from, to] = [on[0][0] - 2, on[on.length - 1][0] + 2];
  const count = Math.max(8, Math.round((to - from) / 4));
  const edge = (x) => {
    const i = Math.max(1, on.findIndex(([px]) => px >= x) === -1 ? on.length - 1 : on.findIndex(([px]) => px >= x));
    const [[ax, ay], [bx, by]] = [on[i - 1], on[i]];
    return ay + ((by - ay) * (Math.min(bx, Math.max(ax, x)) - ax)) / (bx - ax || 1);
  };
  const xs = Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
  const point = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const top = xs.map((x) => point(x, edge(x) - deep * Math.min(1, Math.sqrt(Math.min(x - from, to - x) / deep)) * (0.86 + 0.14 * Math.sin(x / (deep * 1.3)))));
  const under = xs.map((x) => point(x, edge(x) + deep * (0.2 + 0.22 * Math.sin(x / (deep * 0.62))))).reverse();
  return <path d={`M${[...top, ...under].join('L')}Z`} fill="var(--snowfall, #fbfdff)" stroke={ink} strokeWidth={line} strokeLinejoin="round" />;
}
