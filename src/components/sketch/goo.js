import SoftLight from './glow';

// Green goo that fills the fountain on Halloween nights: it brims over the top bowl, oozes down into the basin, and over that too.
// Both parts are drawn in the fountain's own units (fountain.js), and fade in after dark.
const [green, light, dark] = ['#74d13c', '#d3fb8c', '#4c9f2b'];

// the front edge of a round rim at x: its middle, then how wide and deep it is
const edge = (x, [cx, cy, rx, ry]) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
const [bowl, basin] = [[100, 65, 51, 10], [100, 121, 93, 20]];
// each drip: where it hangs from the rim, half its width, and how far down it gets
const over = [[67, 4, 12], [78, 5, 33], [90, 3.6, 10], [101, 4.6, 21], [112, 3.6, 8], [124, 5.2, 55], [135, 3.8, 14]];
const spilt = [[47, 5, 10], [59, 3.6, 5], [131, 4, 6], [144, 5.500, 13]];
const hang = (drips, rim) => drips.map(([x, half, long], i) => {
  const y = edge(x, rim);
  const last = drips[i - 1];
  const between = last ? (x + last[0]) / 2 : 0;
  return `${last ? `Q${between} ${edge(between, rim) - 1} ${x - half} ${(y + 4).toFixed(1)}` : `L${x - half} ${(y + 1).toFixed(1)}`} V${(y + long - half).toFixed(1)} a${half} ${half} 0 0 0 ${half * 2} 0 V${(y + (i === drips.length - 1 ? 1 : 4)).toFixed(1)}`;
}).join(' ');
const sheet = `M59.500 66 ${hang(over, bowl)} L140.500 66 A40.500 5.500 0 0 0 59.500 66Z`;
const tongues = [spilt.slice(0, 2), spilt.slice(2)].map((pair) => {
  const [from, to] = [pair[0][0] - 9, pair[1][0] + 9];
  const pool = [100, 120, 79, 13.5];
  return `M${from} ${edge(from, pool).toFixed(1)} ${hang(pair, basin)} L${to} ${edge(to, pool).toFixed(1)}`;
});
const shine = over.filter(([, , long]) => long > 11).map(([x, half, long]) => `M${x - half * 0.3} ${(edge(x, bowl) + 4).toFixed(1)} v${(long * 0.45).toFixed(1)}`).join(' ');

// what's in the basin, behind the fountain's stem
export function Pool() {
  return (
    <>
      <SoftLight id="goo-light" strength={0.55} color="#8dff4a" />
      <ellipse cx="100" cy="121" rx="79" ry="13.500" fill={green} strokeWidth="4" />
      <path d="M34 119 Q60 111 84 112 M140 113 Q158 115 167 119" fill="none" stroke={dark} strokeWidth="2.500" />
      <path d="M44 127 Q54 130 66 131 M150 128 Q157 126 161 124" fill="none" stroke={light} strokeWidth="2.500" />
      {tongues.map((d) => <path key={d} d={d} fill={green} strokeWidth="3" />)}
      {/* where they come over the edge, it's all one */}
      <path d="M43 129 Q50 131.500 60 132 M133 131.500 Q142 130.500 150 128.500" fill="none" stroke={green} strokeWidth="5" />
      {[[46, 122, 4.500, 0], [70, 126, 3.200, -1.7], [152, 121, 3.800, -2.6], [112, 129, 3, -0.9]].map(([x, y, r, delay]) => (
        <g key={x} className="goo-bubble" style={{ animationDelay: `${delay}s` }}><circle cx={x} cy={y} r={r} fill={light} strokeWidth="1.800" /></g>
      ))}
    </>
  );
}

// what comes over the top bowl, in front of everything
export function Ooze() {
  return (
    <>
      <circle className="goo-drop" cx="101" cy="98" r="3" fill={green} strokeWidth="2.200" />
      <g className="goo-ooze">
        <path d={sheet} fill={green} strokeWidth="3" />
        <path d={shine} fill="none" stroke={light} strokeWidth="2" />
      </g>
      <path d="M68 64 Q78 62 90 62" fill="none" stroke={dark} strokeWidth="2" />
      {/* the spout is still in the middle of it */}
      <path d="M95 65 V46 H105 V65 Q100 67.500 95 65Z" fill="#ddd3bd" strokeWidth="4" />
      <path d="M96 48 V58 a2.500 2.500 0 0 0 5 0 V54 a2 2 0 0 1 4 0 V48Z" fill={green} strokeWidth="2.200" />
      <circle cx="100" cy="42" r="6" fill="#ffd25e" strokeWidth="4" />
      <g fill="url(#goo-light)" stroke="none"><ellipse cx="100" cy="122" rx="122" ry="48" /><ellipse cx="100" cy="72" rx="74" ry="46" /></g>
      <style jsx global>{`
        .goo-ooze { transform-origin: 100px 66px; animation: ooze 4.5s ease-in-out infinite alternate; }
        @keyframes ooze { from { transform: scaleY(0.94); } to { transform: scaleY(1.04); } }
        .goo-bubble { transform-box: fill-box; transform-origin: 50% 100%; animation: goo-bubble 3.4s ease-in infinite; }
        @keyframes goo-bubble { from { transform: scale(0); } 70% { transform: scale(1); opacity: 1; } 78%, to { transform: scale(1.35); opacity: 0; } }
        .goo-drop { animation: goo-drop 4.5s ease-in infinite; }
        @keyframes goo-drop { from, 55% { transform: translateY(-5px); opacity: 1; } 72% { transform: translateY(28px); opacity: 1; } 74%, to { transform: translateY(28px); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .goo-ooze, .goo-bubble { animation: none; } .goo-drop { display: none; } }
      `}</style>
    </>
  );
}
