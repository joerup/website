// Stone paths around a town square, in one flat color with a stone showing here and there. The stones are laid the way a
// mason would (in lanes that bend along each path, and in rings around the fountain), then only a few of them are drawn.
// Seen at an angle, so everything is wider across the page than it is deep.
const ground = '#d8cfbf';
const stone = '#c8bdab';
const edging = '#a2967f';
const few = 0.07; // how many of the stones are drawn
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
    if (random(n + 3, seed + 9) < few) stones.push([...cut.map(([p]) => p), ...cut.map(([, q]) => q).reverse()]);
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
  const stones = [];
  for (let n = 0; garden[2] + n * 18 < rx + 20; n += 1) lay(stones, ring(n), facing(ring(n), ring(n + 1)), 70 + n);
  return { shape: edge(0), stones: stones.filter((points) => points.every((p) => inside(inner, p))) };
};

const inside = (shape, [x, y]) => {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i, i += 1) {
    const [[ax, ay], [bx, by]] = [shape[i], shape[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};

// the square goes over the paths, and its own stones replace theirs
const build = (paths, square) => ({
  shapes: [...paths, square].map(({ shape }) => outline(shape)),
  stones: [...paths.flatMap(({ stones }) => stones.filter((points) => !points.some((p) => inside(square.shape, p)))), ...square.stones].map(outline).join(''),
});

// Winds on to either side, past the edges of even a very wide window
const onward = (x, way) => Array.from({ length: 24 }, (_, i) => [x + way * i * 175, i % 2 ? 636 : 614]);

// Each path carries on behind its building, so it meets the front edge without a visible end.
const desktop = build([
  path([[380, 614], [304, 604], [252, 580], [232, 546], [242, 508], [240, 460]], 27, 16, 4, 4), // app store
  path([[830, 616], [898, 606], [948, 582], [968, 547], [957, 508], [957, 460]], 27, 16, 4, 6), // theater
  path([[500, 622], [420, 640], [310, 612], [170, 606], [40, 636], [-110, 616], [-280, 640], [-450, 614], [-610, 634], [-780, 610], [-960, 636], ...onward(-1150, -1)], 26, 18, 3, 3), // off to the left
  path([[730, 622], [850, 640], [980, 614], [1110, 604], [1220, 634], [1370, 612], [1530, 638], [1700, 614], [1860, 634], [2030, 610], [2200, 636], ...onward(2380, 1)], 26, 18, 3, 5), // off to the right
], plaza([600, 602], [306, 72], 19, [600, 616.7, 123, 36.5], [156, 580]));

// On phones the buildings are stacked and fill the screen, so there's only the square, at the end.
const phone = build([], plaza([200, 1378], [184, 74], 12, [200, 1376, 121, 36]));

const Paths = ({ size, className, shapes, stones }) => (
  <svg viewBox={`0 0 ${size}`} className={`dims w-full overflow-visible ${className}`} strokeLinejoin="round" aria-hidden="true">
    {/* all the edges first, so that there are none where the paths meet */}
    <g fill="none" stroke={edging} strokeWidth="6">{shapes.map((d) => <path key={d} d={d} />)}</g>
    <g fill={ground}>{shapes.map((d) => <path key={d} d={d} />)}</g>
    <path d={stones} fill={stone} stroke={stone} strokeWidth="6" />
  </svg>
);

export default function Cobbles() {
  return (
    <>
      <Paths size="1200 675" className="hidden md:block" {...desktop} />
      <Paths size="400 1500" className="block md:hidden" {...phone} />
    </>
  );
}
