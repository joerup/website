import { useSeason } from './seasons';

// Trees standing on the grass behind the buildings, moving with the town
const crown = [[0, -184, 43], [-39, -156, 37], [40, -159, 38], [-24, -121, 34], [26, -119, 35], [0, -148, 46]];
// the further back a row stands, the paler it is: how much haze is in front of it, then its trunk and outline
const shades = [
  { haze: 0.34, trunk: '#a58a78', ink: '#647d7c' },
  { haze: 0.17, trunk: '#94694b', ink: '#46535f' },
  { haze: 0, trunk: '#8a5a3a', ink: '#352a45' },
];
const mix = (color, other, part) => `#${[1, 3, 5].map((n) => Math.round(parseInt(color.slice(n, n + 2), 16) * (1 - part) + parseInt(other.slice(n, n + 2), 16) * part).toString(16).padStart(2, '0')).join('')}`;

// A tree without its leaves: a trunk that keeps dividing. [thickness, from x, y, to x, y] of each branch, and where the last ones end
const branches = [];
const tips = [];
const grow = (x, y, angle, long, level) => {
  const [toX, toY] = [x + Math.cos(angle) * long, y + Math.sin(angle) * long];
  branches.push([[19, 11, 7, 4.5][level], x, y, toX, toY]);
  if (level === 3) { tips.push([Math.round(toX), Math.round(toY)]); return; }
  const turns = [[-0.62, 0.08, 0.68], [-0.5, 0.42], [-0.45, 0.5]][level];
  turns.forEach((turn, i) => grow(toX, toY, angle + turn + (angle + Math.PI / 2) * 0.12, long * [0.74, 0.7, 0.62][level] * (i % 2 ? 1.06 : 0.96), level + 1));
};
grow(0, 0, -Math.PI / 2, 88, 0);
const line = ([, x, y, toX, toY]) => `M${x.toFixed(1)} ${y.toFixed(1)} L${toX.toFixed(1)} ${toY.toFixed(1)}`;
const thicknesses = [19, 11, 7, 4.5].map((thick) => [thick, branches.filter(([t]) => t === thick).map(line).join('')]);
// snow lies on the ones that aren't too steep
const laden = branches.filter(([, x, , toX], i) => i && Math.abs(toX - x) > 9).map(([thick, x, y, toX, toY]) => line([0, x + (toX - x) * 0.12, y + (toY - y) * 0.12 - thick * 0.5, toX, toY - thick * 0.5])).join('');

const Bare = ({ trunk, ink }) => (
  <g fill="none">
    {thicknesses.map(([thick, d]) => <path key={thick} d={d} stroke={ink} strokeWidth={thick + 8} />)}
    {thicknesses.map(([thick, d]) => <path key={thick} d={d} stroke={trunk} strokeWidth={thick} />)}
  </g>
);
const Crown = ({ of, leaf, ink }) => (
  <>
    <g stroke={ink} strokeWidth="10">{of.map(([cx, cy, r]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />)}</g>
    <g fill={leaf}>{of.map(([cx, cy, r]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />)}</g>
  </>
);
const flowering = [[-40, -170], [-18, -196], [12, -186], [38, -174], [58, -152], [-60, -146], [-28, -150], [2, -158], [28, -146], [-38, -118], [-10, -124], [18, -118], [42, -122]];
// in early spring, small tufts of new leaves on half of the branches
const firstLeaves = tips.filter((_, i) => i % 2).flatMap(([x, y], i) => [[-9, 3, 7], [8, 2, 8], [i % 3 - 1, -7, 8]].map(([across, up, r]) => [x + across, y + up, r + (i % 2) * 1.5]));
const lastLeaves = tips.filter((_, i) => i % 3 !== 1).map(([x, y], i) => [x, y, 15 + ((i * 7) % 4) * 3]);

// one tree, standing on 0, 0, to be reused along its row
const Tree = ({ id, shade: { haze, trunk, ink }, trees: { kind, blossoms, few, buds }, leaf }) => {
  const hazy = (color) => mix(color, '#c4ead2', haze);
  const light = leaf && hazy(mix(leaf, '#fffbd0', 0.2));
  return (
    <g id={id}>
      <ellipse cx="6" cy="1" rx="44" ry="7" fill="var(--shadow)" opacity="0.25" />
      {kind === 'full' ? (
        <>
          <path d="M-10 0 C-6 -30 -7 -70 -9 -112 H10 C7 -92 8 -84 10 -78 L26 -100 L32 -94 L11 -60 C9 -36 9 -18 13 0Z" fill={trunk} stroke={ink} strokeWidth="5" />
          <Crown of={crown} leaf={hazy(leaf)} ink={ink} />
          <path d="M-26 -190 C-20 -208 -2 -214 12 -208 M-58 -160 C-58 -172 -50 -180 -42 -181 M34 -138 C44 -134 54 -138 59 -146" fill="none" stroke={light} strokeWidth="6" />
          {blossoms && flowering.filter((_, i) => !few || i % 3 === 0).map(([x, y], i) => <circle key={x} cx={x} cy={y} r={few ? 5 : 6 + (i % 3)} fill={mix(blossoms[i % 2], '#c4ead2', haze)} />)}
        </>
      ) : <Bare trunk={trunk} ink={ink} />}
      {kind === 'snowy' && <path d={laden} fill="none" stroke="var(--snowfall, #fbfdff)" strokeOpacity={1 - haze} strokeWidth="5.500" />}
      {kind === 'leafing' && <Crown of={firstLeaves} leaf={hazy(leaf)} ink={ink} />}
      {buds && tips.filter((_, i) => (kind === 'leafing' ? i % 4 === 0 : i % 5 < 2)).map(([x, y], i) => <circle key={`${x} ${y}`} cx={x} cy={y} r="4.500" fill={hazy(buds[i % 3 ? 0 : 1])} stroke={ink} strokeWidth="2.500" />)}
      {kind === 'sparse' && <Crown of={lastLeaves} leaf={hazy(leaf)} ink={ink} />}
    </g>
  );
};

// Rows of [x, y, size], the furthest first, each filling the gaps in the one in front.
// Measured in the scene's own units: 1200 x 675
const desktop = [
  [[-455, 442, 0.92], [-345, 440, 1], [-240, 443, 0.92], [-130, 440, 1], [-28, 442, 0.96], [60, 440, 1.12], [290, 440, 1.28], [690, 440, 1.2], [1100, 440, 1.02], [1172, 442, 1.1], [1252, 440, 0.94], [1345, 443, 1.02], [1450, 440, 0.94], [1555, 442, 1], [1650, 440, 0.92]],
  [[-400, 464, 0.95], [-292, 462, 0.9], [-188, 465, 0.96], [-78, 463, 0.92], [22, 464, 1.04], [345, 462, 1.26], [508, 462, 1.32], [735, 462, 1.24], [1128, 463, 1.06], [1222, 465, 0.94], [1300, 462, 0.98], [1400, 464, 0.92], [1505, 463, 0.98], [1605, 464, 0.9]],
  [[-345, 488, 0.94], [-238, 486, 0.88], [-134, 489, 0.96], [-22, 487, 0.92], [1190, 487, 0.9], [1262, 489, 0.9], [1352, 487, 0.96], [1455, 488, 0.9], [1558, 487, 0.94]],
];
// on a phone: closer together, and tall enough to be seen between the roofs
const phone = [[446, 112, 1.3, 0], [468, 128, 1.22, 54]].map(([y, step, size, from]) => Array.from({ length: 12 }, (_, i) => [from + step * i - 40 + ((i * 5) % 3) * 8, y + (i % 2) * 3, size + ((i * 3) % 4) * 0.07]));
// the woods carry on to either side, for very wide windows
const further = (from, step, y) => Array.from({ length: 7 }, (_, i) => [from + step * i + ((i * 5) % 3) * 7, y + (i % 2) * 2, 0.92 + ((i * 3) % 4) * 0.03]);
const wide = desktop.map((row, n) => {
  const xs = row.map(([x]) => x);
  const y = row[0][1];
  return [...further(Math.min(...xs) - 106, -106, y), ...row, ...further(Math.max(...xs) + 104, 106, y)];
});

export const Woods = ({ id, size, rows, className, shades: tints = shades }) => {
  const { trees } = useSeason();
  const leaves = trees.leaves || [null];
  return (
    <svg viewBox={`0 0 ${size}`} className={`dims w-full overflow-visible ${className}`} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>{tints.map((shade, n) => leaves.map((leaf, k) => <Tree key={`${n} ${k}`} id={`${id}-${n}-${k}`} shade={shade} trees={trees} leaf={leaf} />))}</defs>
      {rows.map((row, n) => row.map(([x, y, scale], i) => (
        <use key={`${n} ${x} ${y}`} href={`#${id}-${n}-${(i * 2 + n) % leaves.length}`} transform={`translate(${x} ${y}) scale(${(i + n) % 2 ? -scale : scale} ${scale})`} />
      )))}
    </svg>
  );
};

// Three rows of trees far behind the town, at the foot of the mountains, wide enough for any window. The buildings hide most of them.
// They all stand on the horizon once the town is in view. The closer ones are bigger, less hazy and move further (town.js), so each row's
// branches are in front of the trunks behind it, and on the Glance page the closer two's own trunks are below the bottom of the screen.
const row = (from, step, y, sizes) => Array.from({ length: Math.ceil(7200 / step) }, (_, i) => [from + step * i + ((i * 7) % 5) * 9, y + (i % 3) * 3, sizes[(i * 5) % sizes.length]]);
const distant = [
  ['', { haze: 0.58, trunk: '#b6aaa1', ink: '#93aaac' }, row(-3130, 122, 208, [0.92, 1.04, 0.84, 1.1, 0.96, 0.88, 1])],
  ['nearer', { haze: 0.4, trunk: '#a39084', ink: '#698286' }, row(-3170, 186, 230, [1.54, 1.7, 1.46, 1.62, 1.76, 1.5])],
  ['nearest', { haze: 0.27, trunk: '#9a7c6b', ink: '#50666d' }, row(-3090, 216, 232, [1.84, 2, 1.74, 1.92, 2.06, 1.8, 1.9])],
];
export const Treeline = () => distant.map(([name, shade, trees], n) => (
  <div key={name} className={`treeline ${name}`}><Woods id={`far-tree-${n}`} size="1000 230" className="h-full" rows={[trees]} shades={[shade]} /></div>
));

export default function Grove() {
  return (
    <>
      <Woods id="tree" size="1200 675" className="hidden md:block" rows={wide} />
      <Woods id="tree-phone" size="1200 675" className="block md:hidden" rows={phone} />
    </>
  );
}
