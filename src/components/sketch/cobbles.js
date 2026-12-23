// Cobblestone paths around a town square. The stones are laid the way a mason would: in lanes that bend
// along each path, and in rings around the fountain with a border course following the square's wavy edge.
// Seen at an angle, so everything is wider across the page than it is deep.
const ink = '#352a45';
const grout = '#8f8880';
const shades = ['#cfc8bd', '#c2bbb1', '#d9d2c5', '#b8b2aa', '#cbc0b0'];
const wave = (s, seed) => Math.sin(s / 17 + seed) * 2.6 + Math.sin(s / 9.5 + seed * 2.3) * 1.3;
const random = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const between = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const outline = (shape) => `M${shape.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

// a smooth line through the given points, sampled every few units
const smooth = (points) => {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const line = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const steps = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5);
    for (let n = 0; n < steps; n += 1) {
      const t = n / steps;
      line.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
    }
  }
  return [...line, points[points.length - 1]];
};


// Lays one row of stones between two edges (lists of matching points), bending with them.
// Each stone is drawn smaller than its place, then rounded and filled out by a thick line of its own color.
const inset = 4.4;
const lay = (stones, one, two, seed) => {
  // a stone seen end-on looks shorter than one seen from the side
  const along = [0];
  for (let i = 1; i < one.length; i += 1) {
    const [a, b] = [mix(one[i - 1], two[i - 1], 0.5), mix(one[i], two[i], 0.5)];
    along.push(along[i - 1] + Math.hypot((b[0] - a[0]) / 18, (b[1] - a[1]) / 13));
  }
  const total = along[along.length - 1];
  const count = Math.max(1, Math.round(total));
  const joint = (n) => (n === 0 || n === count ? n : n + (random(n, seed) - 0.5) * 0.42) * (total / count);
  let i = 0;
  const at = (place) => {
    while (i > 0 && along[i] > place) i -= 1;
    while (i < along.length - 2 && along[i + 1] < place) i += 1;
    const t = (place - along[i]) / (along[i + 1] - along[i] || 1);
    return [mix(one[i], one[i + 1], t), mix(two[i], two[i + 1], t)];
  };
  for (let n = 0; n < count; n += 1) {
    const [from, to] = [joint(n), joint(n + 1)];
    const [a, b] = [at(from), at(to)];
    const long = between(mix(...a, 0.5), mix(...b, 0.5));
    const trim = Math.min(0.42, inset / long) * (to - from);
    const cut = [from + trim, (from + to) / 2, to - trim].map((place) => {
      const [p, q] = at(place);
      const t = Math.min(0.42, inset / between(p, q));
      return [mix(p, q, t), mix(q, p, t)];
    });
    stones.push({ shade: Math.floor(random(n + 3, seed + 9) * shades.length), points: [...cut.map(([p]) => p), ...cut.map(([, q]) => q).reverse()] });
  }
};

// For each point on one ring, the nearest point on the next, so that the joints between stones run straight across
const facing = (one, two) => one.map((p) => two.reduce((best, q) => (between(p, q) < between(p, best) ? q : best)));

const path = (points, wide, deep, lanes, seed) => {
  const line = smooth(points);
  const sides = [[], []];
  const lengths = [];
  let s = 0;
  line.forEach(([x, y], i) => {
    const before = line[Math.max(0, i - 1)];
    const after = line[Math.min(line.length - 1, i + 1)];
    const length = between(before, after) || 1;
    const across = [-(after[1] - before[1]) / length, (after[0] - before[0]) / length];
    s += between(before, [x, y]);
    lengths.push(s);
    [1, -1].forEach((side, k) => {
      const w = wave(s, seed + k * 2);
      sides[k].push([x + side * across[0] * (wide + w), y + side * across[1] * (deep + w)]);
    });
  });
  const lane = (n) => sides[0].map((p, i) => mix(p, sides[1][i], n / lanes + (n > 0 && n < lanes ? Math.sin(lengths[i] / 21 + n * 2 + seed) * 0.035 : 0)));
  const stones = [];
  for (let n = 0; n < lanes; n += 1) lay(stones, lane(n), lane(n + 1), seed * 10 + n);
  return { shape: [...sides[0], ...[...sides[1]].reverse()], stones };
};

// The town square: a big rounded opening with some extra room at the front.
// `garden` is the patch of grass in the middle that the rings of stones go around.
// `neck`, if any, is [how far either side of the middle, how far down]: beyond that the back edge stays low, which leaves
// grass for the lamps on both sides of the library's steps.
const plaza = ([cx, cy], [rx, ry], front, garden, neck) => {
  const turn = Array.from({ length: 481 }, (_, i) => (i / 480) * Math.PI * 2);
  const edge = (less) => turn.map((a) => {
    const w = Math.sin(a * 5 + 0.6) * 2.4 + Math.sin(a * 13) * 2.2 + Math.sin(a * 22) * 1.2;
    const [x, y] = [cx + Math.cos(a) * (rx + w * 2.2 - less * 18), cy + Math.sin(a) * (ry + w + (a < Math.PI ? front : 0) - less * 12)];
    if (!neck || a < Math.PI) return [x, y];
    const t = Math.min(1, Math.max(0, (Math.abs(x - cx) - neck[0] + 30 + less * 14) / 30));
    return [x, y + t * t * (3 - 2 * t) * Math.max(0, neck[1] + w * 0.8 + less * 12 - y)];
  });
  const ring = (n) => turn.map((a) => [garden[0] + Math.cos(a) * (garden[2] - 4 + n * 18), garden[1] + Math.sin(a) * (garden[3] - 3 + n * 11.5)]);
  const inner = edge(1);
  const [stones, border] = [[], []];
  for (let n = 0; garden[2] + n * 18 < rx + 20; n += 1) lay(stones, ring(n), facing(ring(n), ring(n + 1)), 70 + n);
  lay(border, facing(edge(0), inner), edge(0), 99);
  return { shape: edge(0), inner, stones: stones.filter(({ points }) => points.filter((p) => inside(inner, p)).length > 1), border };
};

const inside = (shape, [x, y]) => {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i, i += 1) {
    const [[ax, ay], [bx, by]] = [shape[i], shape[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};

// Tufts of grass along the outer edge of the paths, here and there. Each one: [x, y, which kind, size, facing left or right].
const tufts = [
  { blades: [[-5, -8, 9], [-1.5, -2, 14], [2, 3, 11], [5, 9, 7]] },
  { blades: [[-3, -7, 8], [0, 1, 12], [3, 8, 9]] },
  { blades: [[-2, -5, 7], [1.5, 4, 9]] },
  { blades: [[-4, -8, 8], [0, -1, 10], [3.5, 8, 7]], flower: [2, -17] }, // a dandelion
].map(({ blades, flower }) => ({
  // [where it grows, where its tip leans to, how tall]
  grass: blades.map(([from, to, tall]) => `M${from - 2.4} 0 Q${from - 2} ${-tall * 0.6} ${to} ${-tall} Q${from + 3} ${-tall * 0.5} ${from + 2.4} 0Z`).join(''),
  flower,
}));
const grow = (shapes, seed) => {
  const grown = [];
  shapes.forEach((shape, k) => {
    let next = 30;
    let far = 0;
    let n = 0;
    shape.forEach((point, i) => {
      if (!i) return;
      const before = shape[i - 1];
      const length = between(before, point);
      far += length;
      if (far < next || !length) return;
      n += 1;
      const pick = (of) => random(n * 7 + of, seed + k * 13);
      // now and then two side by side, otherwise well apart
      next = far + (pick(1) < 0.25 ? 13 + pick(2) * 6 : 55 + pick(2) * 130);
      // just outside the edge, on whichever side that is
      const out = [(point[1] - before[1]) / length, -(point[0] - before[0]) / length];
      const spots = [1, -1].map((side) => [point[0] + side * out[0] * 5, point[1] + side * out[1] * 4 + 1]);
      const spot = spots.find((at) => !shapes.some((other) => inside(other, at)));
      if (!spot) return;
      // no flowers behind the station, where they'd look like part of its display
      const station = spot[0] > 960 && spot[0] < 1160;
      const kind = pick(3) < 0.14 && !station ? 3 : Math.floor(pick(4) * 3);
      grown.push([+spot[0].toFixed(1), +spot[1].toFixed(1), kind, +(1 + pick(5) * 0.45).toFixed(2), pick(6) < 0.5 ? -1 : 1]);
    });
  });
  return grown.sort((a, b) => a[1] - b[1]);
};

const byShade = (stones) => shades.map((_, n) => stones.filter(({ shade }) => shade === n).map(({ points }) => outline(points)).join(''));
// later paths are laid over earlier ones, and the square over them all
const build = (paths, square, seed) => ({
  weeds: grow([...paths, square].map(({ shape }) => shape), seed),
  paths: paths.map(({ shape, stones }) => ({ shape: outline(shape), stones: byShade(stones.filter(({ points }) => !points.every((p) => inside(square.shape, p)))) })),
  square: { shape: outline(square.shape), inner: outline(square.inner), stones: byShade(square.stones), border: byShade(square.border) },
});

// Each path carries on behind its building, so it meets the front edge without a visible end.
const desktop = build([
  path([[380, 614], [304, 604], [252, 580], [232, 546], [242, 508], [240, 460]], 27, 16, 4, 4), // app store
  path([[830, 616], [898, 606], [948, 582], [968, 547], [957, 508], [957, 460]], 27, 16, 4, 6), // theater
  path([[500, 622], [420, 640], [310, 612], [170, 606], [40, 636], [-110, 616], [-280, 640], [-450, 614], [-610, 634], [-780, 610], [-960, 636], [-1150, 616]], 26, 18, 3, 3), // off to the left
  path([[730, 622], [850, 640], [980, 614], [1110, 604], [1220, 634], [1370, 612], [1530, 638], [1700, 614], [1860, 634], [2030, 610], [2200, 636], [2380, 616]], 26, 18, 3, 5), // off to the right
], plaza([600, 602], [306, 72], 19, [600, 616.7, 123, 36.5], [156, 580]), 21);

// On phones the buildings are stacked and fill the screen, so there's only the square, at the end.
const phone = build([], plaza([200, 1378], [184, 74], 12, [200, 1376, 121, 36]), 22);

const Stones = ({ stones }) => <g strokeWidth="7">{stones.map((d, i) => <path key={shades[i]} d={d} fill={shades[i]} stroke={shades[i]} />)}</g>;
// Edged in green, since the usual dark outline would swallow anything this thin
const Weeds = ({ weeds }) => (
  <g stroke="#2f6b3c" strokeWidth="1.500">
    {weeds.map(([x, y, kind, size, way]) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(${way * size} ${size})`}>
        {tufts[kind].flower && <path d={`M0 0 Q0 -9 ${tufts[kind].flower.join(' ')}`} fill="none" />}
        <path d={tufts[kind].grass} fill="#62ad5f" />
        {tufts[kind].flower && <circle cx={tufts[kind].flower[0]} cy={tufts[kind].flower[1]} r="3.400" fill="#ffd25e" stroke={ink} strokeWidth="1.800" />}
      </g>
    ))}
  </g>
);
const Paths = ({ id, size, className, paths, square, weeds }) => (
  <svg viewBox={`0 0 ${size}`} className={`dims w-full overflow-visible ${className}`} strokeLinejoin="round" aria-hidden="true">
    <clipPath id={id}><path d={square.inner} /></clipPath>
    <g fill="none" stroke={ink} strokeWidth="8">{[...paths, square].map(({ shape }) => <path key={shape} d={shape} />)}</g>
    {[...paths, square].map(({ shape, stones }, i) => (
      <g key={shape}>
        <path d={shape} fill={grout} />
        {/* a line of grout where this meets the paths already laid */}
        {i > 0 && (
          <>
            <clipPath id={`${id}-${i}`}>{paths.slice(0, i).map((path) => <path key={path.shape} d={path.shape} />)}</clipPath>
            <path d={shape} clipPath={`url(#${id}-${i})`} fill="none" stroke={grout} strokeWidth="4" />
          </>
        )}
        <g clipPath={shape === square.shape ? `url(#${id})` : undefined}><Stones stones={stones} /></g>
      </g>
    ))}
    <path d={square.inner} fill="none" stroke={grout} strokeWidth="3.500" />
    <Stones stones={square.border} />
    <Weeds weeds={weeds} />
  </svg>
);

export default function Cobbles() {
  return (
    <>
      <Paths id="cobbles" size="1200 675" className="hidden md:block" {...desktop} />
      <Paths id="cobbles-phone" size="400 1500" className="block md:hidden" {...phone} />
    </>
  );
}
