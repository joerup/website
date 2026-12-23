// Greenery for Christmas and Thanksgiving. For the library: a garland under its sign and a wreath in each window for Christmas, and one wreath of fall leaves for Thanksgiving. The street lamps have wreaths for Christmas too.
// things around a circle, `out` from its middle. Rounded, so that the server and the browser agree on them
const ring = (n, out, draw) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return draw(+(Math.cos(a) * out).toFixed(2), +(Math.sin(a) * out).toFixed(2), i, Math.round((a * 180) / Math.PI)); });

const Bow = ({ at: [x, y], size = 1, color = '#d8433f', ink }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} fill={color} stroke={ink} strokeWidth="2.400">
    <path d="M-1 1 L-6 12 L-2 11 L0 3 L2 11 L6 12 L1 1Z" /><path d="M0 0 C-4 -7 -11 -7 -11 0 C-11 7 -4 6 0 0Z M0 0 C4 -7 11 -7 11 0 C11 7 4 6 0 0Z" /><circle r="2.800" />
  </g>
);

// its tufts take turns with their colors
const looks = {
  pine: { tufts: ['#3f8f5b'], light: '#6bb57e', berries: ['#ff5d55', '#ffd25e'], bow: '#d8433f' },
  leaves: { tufts: ['#e07f33', '#c9553a', '#eab043'], light: '#ffd58a', berries: ['#8f2b2c'], bow: '#a5432f' },
};
export function Wreath({ at: [x, y], of = 'pine', size = 1, ink }) {
  const { tufts, light, berries, bow } = looks[of];
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} strokeWidth="2.600">
      {/* the outline of all its tufts first, so that they join up */}
      {ring(12, 11, (cx, cy, i) => <circle key={i} cx={cx} cy={cy} r="4.600" fill={ink} stroke={ink} strokeWidth="4.800" />)}
      {ring(12, 11, (cx, cy, i) => <circle key={i} cx={cx} cy={cy} r="4.600" fill={tufts[i % tufts.length]} stroke="none" />)}
      <circle r="11" fill="none" stroke={light} strokeWidth="2" strokeDasharray="2.500 4.400" />
      {ring(6, 11.5, (cx, cy, i) => <circle key={i} cx={cx} cy={cy} r="1.900" fill={berries[i % berries.length]} stroke="none" />)}
      <Bow at={[0, 12]} size={0.72} color={bow} ink={ink} />
    </g>
  );
}

// hung from each of these points, with a bow on every one
export function Garland({ from: hooks, y, ink }) {
  const swags = hooks.slice(1).map((x, i) => `M${hooks[i]} ${y} Q${(x + hooks[i]) / 2} ${y + 20} ${x} ${y}`).join(' ');
  const berries = hooks.slice(1).flatMap((x, i) => [0.24, 0.5, 0.76].map((t) => [+(hooks[i] + (x - hooks[i]) * t).toFixed(2), +(y + 40 * t * (1 - t)).toFixed(2)]));
  return (
    <g fill="none">
      <path d={swags} stroke={ink} strokeWidth="11" />
      <path d={swags} stroke="#3f8f5b" strokeWidth="6.500" />
      <path d={swags} stroke="#6bb57e" strokeWidth="3" strokeDasharray="1 6.500" />
      {berries.map(([x, at], i) => <circle key={x} cx={x} cy={at} r="2.100" fill={i % 2 ? '#ff5d55' : '#ffd25e'} />)}
      {hooks.map((x) => <Bow key={x} at={[x, y]} size={0.85} ink={ink} />)}
    </g>
  );
}
