import SoftLight from './glow';

// The big tree in the middle of the square, where the fountain is the rest of the year (fountain.js, which has its bushes and lawn).
// Its branches reach all the way down to the snow. The star's tip just overlaps the library's middle paper, below its words.
const ink = '#352a45';
export const festive = ['#ff5d55', '#5fd483', '#ffd25e', '#62b4ff', '#ff94d2'];
// each layer of branches, from the bottom: [its top, how far down it hangs, half its width, how many boughs, how many lights]
const layers = [[79, 152, 77, 6, 8], [50, 122, 64, 5, 7], [24, 92, 52, 5, 5], [0, 61, 38, 4, 4], [-21, 33, 25, 3, 3]];
const greens = ['#35794a', '#3b8452', '#43905a', '#4c9c63', '#57a86d'];
const n1 = (x) => +x.toFixed(1);
const shape = ([top, low, half, boughs]) => {
  const wide = (2 * half) / boughs;
  const hem = Array.from({ length: boughs }, (_, i) => `Q${n1(100 + half - wide * (i + 0.5))} ${low + 12} ${n1(100 + half - wide * (i + 1))} ${low - (i === boughs - 1 ? 0 : 3)}`).join(' ');
  const slope = (side) => [`${n1(100 + side * half * 0.32)} ${n1(top + (low - top) * 0.55)}`, `${n1(100 + side * half * 0.7)} ${low - 14}`];
  return `M100 ${top} C${slope(1).join(' ')} ${100 + half} ${low} ${hem} C${slope(-1).reverse().join(' ')} 100 ${top}Z`;
};
// snow lying on both ends of a layer
const snow = ([, low, half]) => [-1, 1].map((side) => {
  const at = (x, y) => `${n1(100 + side * half * x)} ${n1(low + y)}`;
  return `M${at(0.5, -23)} Q${at(0.76, -17)} ${at(1.01, -1)} Q${at(0.93, -1)} ${at(0.87, -6)} Q${at(0.79, -4)} ${at(0.74, -11)} Q${at(0.64, -10)} ${at(0.5, -23)}Z`;
}).join('');
const needles = ([, low, half, boughs]) => Array.from({ length: boughs }, (_, i) => { const x = 100 - half + ((2 * half) / boughs) * (i + 0.5); return `M${n1(x - 5)} ${low - 2} q4 4 8 1`; }).join('');
// a string of lights hangs across each layer
const string = ([, low, half]) => `M${n1(100 - half * 0.74)} ${low - 15} Q100 ${low + 3} ${n1(100 + half * 0.74)} ${low - 15}`;
const lights = layers.flatMap(([, low, half, , count], n) => Array.from({ length: count }, (_, i) => {
  const t = (i + 0.5) / count;
  return [n1(100 + (t * 2 - 1) * half * 0.74), n1(low - 15 + 36 * t * (1 - t)), festive[(i * 2 + n) % 5]];
}));
const baubles = [[48, 146, 2], [86, 152, 0], [126, 150, 3], [151, 145, 4], [66, 113, 3], [111, 121, 2], [138, 113, 0], [82, 86, 4], [123, 84, 3], [97, 57, 0], [107, 29, 2]];
const canes = [[105, 146], [88, 117], [104, 86]];
const star = `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; const r = i % 2 ? 8.5 : 19; return `${n1(100 + Math.sin(a) * r)} ${n1(-22 - Math.cos(a) * r)}`; }).join('L')}Z`;

export default function ChristmasTree({ Layer }) {
  return (
    <>
      <Layer className="water-lit absolute inset-0">
        <ellipse className="shadow-day" cx="100" cy="159" rx="90" ry="9" fill={ink} opacity="0.2" stroke="none" />
        {layers.map((layer, n) => (
          <g key={n}>
            <path d={shape(layer)} fill={greens[n]} />
            <path d={needles(layer)} fill="none" stroke="#7cc48c" strokeWidth="2.200" />
            <path d={snow(layer)} fill="#fbfdff" strokeWidth="2.200" />
            <path d={string(layer)} fill="none" stroke="#24523a" strokeWidth="2" />
          </g>
        ))}
        {canes.map(([x, y]) => (
          <g key={x} fill="none"><path d={`M${x} ${y + 9} V${y - 2} q0 -6 5 -6 q5 0 5 5`} strokeWidth="6.500" /><path d={`M${x} ${y + 9} V${y - 2} q0 -6 5 -6 q5 0 5 5`} stroke="#fff" strokeWidth="3.600" /><path d={`M${x} ${y + 9} V${y - 2} q0 -6 5 -6 q5 0 5 5`} stroke="#e8413c" strokeWidth="3.600" strokeLinecap="butt" strokeDasharray="3 3.500" /></g>
        ))}
        {baubles.map(([x, y, c]) => (
          <g key={`${x} ${y}`}><circle cx={x} cy={y} r="5.800" fill={festive[c]} strokeWidth="2.600" /><path d={`M${x - 2.8} ${y - 0.6} q0.300 -2.200 2.300 -2.500`} fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.700" /></g>
        ))}
      </Layer>
      <Layer className="glow absolute inset-0">
        <SoftLight id="tree-light" strength={0.4} color="#ffe2a0" />
        <SoftLight id="star-light" strength={0.8} color="#ffe48f" />
        <g stroke="none">
          <ellipse cx="100" cy="166" rx="160" ry="42" fill="url(#tree-light)" />
          <ellipse cx="100" cy="78" rx="112" ry="112" fill="url(#tree-light)" />
          <circle className="star-light" cx="100" cy="-22" r="58" fill="url(#star-light)" />
          {festive.map((color, i) => <SoftLight key={color} id={`tree-light-${i}`} strength={0.8} color={color} />)}
          {lights.map(([x, y, color]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="15" fill={`url(#tree-light-${festive.indexOf(color)})`} />)}
        </g>
      </Layer>
      <Layer className="absolute inset-0">
        {lights.map(([x, y, color], i) => <circle key={`${x} ${y}`} className="tree-light" style={{ animationDelay: `${-(i % 4) * 0.7}s` }} cx={x} cy={y} r="3.700" fill={color} strokeWidth="1.800" />)}
        <path d={star} fill="#ffd84f" strokeWidth="4" />
        <path d="M100 -32 L103 -25 L110 -24.5" fill="none" stroke="#fff6cf" strokeWidth="2.400" />
      </Layer>
      <style jsx global>{`
        .tree-light { animation: tree-light 2.8s ease-in-out infinite; }
        @keyframes tree-light { 50% { filter: brightness(0.72); } }
        .star-light { transform-box: fill-box; transform-origin: center; animation: star-light 4s ease-in-out infinite alternate; }
        @keyframes star-light { from { transform: scale(0.88); } to { transform: scale(1.12); } }
        @media (prefers-reduced-motion: reduce) { .tree-light, .star-light { animation: none; } }
      `}</style>
    </>
  );
}
