import SoftLight from './glow';

// The big tree in the middle of the square, where the fountain is the rest of the year (fountain.js, which has its bushes and lawn)
const ink = '#352a45';
export const festive = ['#ff5d55', '#5fd483', '#ffd25e', '#62b4ff', '#ff94d2'];
// each layer of branches, from the bottom: [its top, how far down it hangs, half its width]
const layers = [[62, 146, 74], [22, 100, 60], [-8, 58, 45], [-30, 20, 29]];
const shape = ([top, low, half]) => {
  const n = 5;
  const scallops = Array.from({ length: n }, (_, i) => { const x = half - (2 * half * (i + 1)) / n; return `Q${(x + half / n).toFixed(1)} ${low + 13} ${x.toFixed(1)} ${low - (i === n - 1 ? 0 : 2)}`; }).join(' ');
  return `M100 ${top} C${100 + half * 0.35} ${top + (low - top) * 0.55} ${100 + half * 0.7} ${low - 14} ${100 + half} ${low} ${scallops.replace(/Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/g, (_, a, b, c, d) => `Q${100 + +a} ${b} ${100 + +c} ${d}`)} C${100 - half * 0.7} ${low - 14} ${100 - half * 0.35} ${top + (low - top) * 0.55} 100 ${top}Z`;
};
const snow = ([top, low, half]) => {
  const y = top + (low - top) * 0.6;
  const w = half * 0.5;
  return `M${100 - w} ${y + 9} Q${100 - w * 0.4} ${y - 4} 100 ${y - 14} Q${100 + w * 0.5} ${y - 4} ${100 + w} ${y + 8} Q${100 + w * 0.72} ${y + 1} ${100 + w * 0.45} ${y + 4} Q${100 + w * 0.2} ${y + 8} 100 ${y + 1} Q${100 - w * 0.25} ${y - 1} ${100 - w * 0.45} ${y + 6} Q${100 - w * 0.75} ${y + 2} ${100 - w} ${y + 9}Z`;
};
// strings of lights, hanging across each layer
const lights = layers.flatMap(([, low, half], n) => Array.from({ length: 7 - n }, (_, i) => {
  const t = (i + 0.5) / (7 - n);
  return [100 + (t * 2 - 1) * half * 0.84, low - 15 + Math.sin(t * Math.PI) * 11, festive[(i * 2 + n) % 5]];
}));
const baubles = [[72, 112, 0], [128, 116, 3], [99, 126, 2], [78, 76, 2], [121, 74, 0], [101, 86, 4], [90, 40, 3], [112, 38, 2]];
const gifts = [[46, 163, 26, 19, '#e8574a', '#ffd25e'], [128, 164, 30, 22, '#4d8fd1', '#fff4da'], [76, 167, 20, 15, '#ffd25e', '#d8433f'], [160, 166, 19, 14, '#9b6fc0', '#ffc4d2']];

export default function ChristmasTree({ Layer: Whole }) {
  // just short enough to leave the library's papers clear
  const Layer = ({ className, children }) => <Whole className={className}><g transform="translate(12 19.200) scale(0.88)">{children}</g></Whole>;
  return (
    <>
      <Layer className="water-lit absolute inset-0">
        <path d="M88 140 H112 V160 H88Z" fill="#8a5a35" />
        {layers.map((layer, n) => (
          <g key={n}>
            <path d={shape(layer)} fill={['#3b8452', '#43905a', '#4c9c63', '#57a86d'][n]} />
            {n > 0 && <path d={snow(layer)} fill="#fbfdff" stroke="none" />}
          </g>
        ))}
        {baubles.map(([x, y, c]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="5" fill={festive[c]} strokeWidth="2.800" />)}
        {gifts.map(([x, y, w, h, paper, ribbon]) => (
          <g key={x} strokeWidth="3.500">
            <path d={`M${x} ${y} V${y - h} H${x + w} V${y}Z`} fill={paper} />
            <path d={`M${x + w / 2} ${y - 2} V${y - h + 2}`} stroke={ribbon} strokeWidth="4.500" />
            <path d={`M${x + w / 2} ${y - h} q-9 -9 -10 -2 q1 3 10 2 q9 -9 10 -2 q-1 3 -10 2`} fill={ribbon} strokeWidth="2.600" />
          </g>
        ))}
      </Layer>
      <Layer className="glow absolute inset-0">
        <SoftLight id="tree-light" strength={0.38} color="#ffe2a0" />
        <g stroke="none">
          <ellipse cx="100" cy="150" rx="150" ry="44" fill="url(#tree-light)" />
          <circle cx="100" cy="-36" r="52" fill="url(#tree-light)" />
          {festive.map((color, i) => <SoftLight key={color} id={`tree-light-${i}`} strength={0.75} color={color} />)}
          {lights.map(([x, y, color]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="14" fill={`url(#tree-light-${festive.indexOf(color)})`} />)}
        </g>
      </Layer>
      <Layer className="absolute inset-0">
        {lights.map(([x, y, color], i) => <circle key={`${x} ${y}`} className="tree-light" style={{ animationDelay: `${-(i % 4) * 0.7}s` }} cx={x} cy={y} r="3.400" fill={color} strokeWidth="1.800" />)}
        <path d="M100 -52 L104.700 -41.500 L116 -40.300 L107.500 -32.700 L110 -21.500 L100 -27.300 L90 -21.500 L92.500 -32.700 L84 -40.300 L95.300 -41.500Z" fill="#ffd84f" strokeWidth="3.500" />
      </Layer>
      <style jsx global>{`
        .tree-light { animation: tree-light 2.8s ease-in-out infinite; }
        @keyframes tree-light { 50% { filter: brightness(0.72); } }
        @media (prefers-reduced-motion: reduce) { .tree-light { animation: none; } }
      `}</style>
    </>
  );
}
