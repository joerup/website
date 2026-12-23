// Trees standing on the grass behind the buildings, moving with the town
const crown = [[0, -184, 43], [-39, -156, 37], [40, -159, 38], [-24, -121, 34], [26, -119, 35], [0, -148, 46]];
// the further back a row stands, the paler it is
const shades = [
  { leaf: '#93c595', light: '#a5d2a4', trunk: '#a58a78', ink: '#647d7c' },
  { leaf: '#79b27a', light: '#8cc18a', trunk: '#94694b', ink: '#46535f' },
  { leaf: '#62a163', light: '#77b573', trunk: '#8a5a3a', ink: '#352a45' },
];

// one tree of each shade, standing on 0, 0, to be reused for its whole row
const Tree = ({ id, shade: { leaf, light, trunk, ink } }) => (
  <g id={id}>
    <ellipse cx="6" cy="1" rx="44" ry="7" fill="#2f5a35" opacity="0.25" />
    <path d="M-10 0 C-6 -30 -7 -70 -9 -112 H10 C7 -92 8 -84 10 -78 L26 -100 L32 -94 L11 -60 C9 -36 9 -18 13 0Z" fill={trunk} stroke={ink} strokeWidth="5" />
    <g stroke={ink} strokeWidth="10">{crown.map(([cx, cy, r]) => <circle key={cy} cx={cx} cy={cy} r={r} />)}</g>
    <g fill={leaf}>{crown.map(([cx, cy, r]) => <circle key={cy} cx={cx} cy={cy} r={r} />)}</g>
    <path d="M-26 -190 C-20 -208 -2 -214 12 -208 M-58 -160 C-58 -172 -50 -180 -42 -181 M34 -138 C44 -134 54 -138 59 -146" fill="none" stroke={light} strokeWidth="6" />
  </g>
);

// Rows of [x, y, size], the furthest first, each filling the gaps in the one in front.
// Measured in the scene's own units: 1200 x 675, or 400 x 1500 on a phone
const desktop = [
  [[-455, 442, 0.92], [-345, 440, 1], [-240, 443, 0.92], [-130, 440, 1], [-28, 442, 0.96], [60, 440, 1.12], [290, 440, 1.28], [690, 440, 1.2], [1100, 440, 1.02], [1172, 442, 1.1], [1252, 440, 0.94], [1345, 443, 1.02], [1450, 440, 0.94], [1555, 442, 1], [1650, 440, 0.92]],
  [[-400, 464, 0.95], [-292, 462, 0.9], [-188, 465, 0.96], [-78, 463, 0.92], [22, 464, 1.04], [345, 462, 1.26], [508, 462, 1.32], [735, 462, 1.24], [1128, 463, 1.06], [1222, 465, 0.94], [1300, 462, 0.98], [1400, 464, 0.92], [1505, 463, 0.98], [1605, 464, 0.9]],
  [[-345, 488, 0.94], [-238, 486, 0.88], [-134, 489, 0.96], [-22, 487, 0.92], [1190, 487, 0.9], [1262, 489, 0.9], [1352, 487, 0.96], [1455, 488, 0.9], [1558, 487, 0.94]],
];
// on a phone: a line of them between the mountains and the first building, then some on either side of the library and the theater
const phone = [
  [[62, 292, 0.95], [130, 290, 0.92], [200, 292, 0.95], [272, 290, 0.92], [342, 292, 0.95], [62, 808, 0.95], [342, 808, 0.95], [64, 1296, 0.95], [340, 1296, 0.95]],
  [[4, 334, 1.12], [398, 336, 1.1], [4, 868, 1.15], [398, 872, 1.12], [2, 1356, 1.1], [400, 1352, 1.12]],
];
// the woods carry on to either side, for very wide windows
const further = (from, step, y) => Array.from({ length: 7 }, (_, i) => [from + step * i + ((i * 5) % 3) * 7, y + (i % 2) * 2, 0.92 + ((i * 3) % 4) * 0.03]);
const wide = desktop.map((row, n) => {
  const xs = row.map(([x]) => x);
  const y = row[0][1];
  return [...further(Math.min(...xs) - 106, -106, y), ...row, ...further(Math.max(...xs) + 104, 106, y)];
});

export const Woods = ({ id, size, rows, className }) => (
  <svg viewBox={`0 0 ${size}`} className={`dims w-full overflow-visible ${className}`} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <defs>{shades.map((shade, n) => <Tree key={shade.leaf} id={`${id}-${n}`} shade={shade} />)}</defs>
    {rows.map((trees, n) => trees.map(([x, y, scale], i) => (
      <use key={`${n} ${x} ${y}`} href={`#${id}-${n}`} transform={`translate(${x} ${y}) scale(${(i + n) % 2 ? -scale : scale} ${scale})`} />
    )))}
  </svg>
);

export default function Grove() {
  return (
    <>
      <Woods id="tree" size="1200 675" className="hidden md:block" rows={wide} />
      <Woods id="tree-phone" size="400 1500" className="block md:hidden" rows={phone} />
    </>
  );
}
