import Bush from './bush';
import ChristmasTree from './christmas-tree';
import SoftLight from './glow';
import { Ooze, Pool } from './goo';
import { useSeason } from './seasons';
import SnowCap from './snow-cap';

const ink = '#352a45';

// --- the garden: a wavy patch of grass with bushes
const lawn = `M${Array.from({ length: 90 }, (_, i) => {
  const a = (i / 90) * Math.PI * 2;
  const w = Math.sin(a * 8) * 2.6 + Math.sin(a * 13 + 1) * 1.6;
  return `${(100 + Math.cos(a) * (152 + w * 1.6)).toFixed(1)} ${(150 + Math.sin(a) * (45 + w)).toFixed(1)}`;
}).join('L')}Z`;

// --- the fountain: a jet into the top bowl, which spills over into the basin
const jets = ['M100 38 C95 8 72 14 69 63', 'M100 38 C98 14 87 20 86 64', 'M100 38 V12'];
const spills = ['M57 72 C44 78 38 96 37 119', 'M77 84 C72 92 71 108 71 126'];
const Water = ({ paths }) => [null, 'translate(200 0) scale(-1 1)'].map((flip) => (
  <g key={flip} transform={flip} fill="none">
    {paths.map((d) => <path key={d} d={d} stroke="#6fc0e6" strokeWidth="6" />)}
    {paths.map((d) => <path key={d} d={d} className="flow" stroke="#e6f8ff" strokeWidth="2.600" />)}
  </g>
));

// Lamps under the water, lit at night: [x, y] of each
const lamps = [[34, 122], [62, 128], [100, 130], [138, 128], [166, 122]];

const Layer = ({ className, children }) => (
  <svg viewBox="0 0 200 172" className={`block w-full overflow-visible ${className}`} stroke={ink} strokeWidth="4.500" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>
);

// the bushes in front: [x, y, size]. The tree's are out to the sides, clear of its branches
const around = [[-14, 161, 0.95], [214, 161, 0.95], [36, 183, 0.78], [164, 183, 0.78], [100, 189, 0.62]];
const aroundTree = [[-18, 160, 0.95], [218, 160, 0.95], [22, 183, 0.72], [178, 183, 0.72]];

const names = { full: 'Fountain', frozen: 'Fountain, frozen over', cobwebs: 'Fountain, full of cobwebs, and of green goo at night', tree: 'Christmas tree' };

// In winter it's frozen: still water, and icicles all around the top bowl
const icicles = [[54, 78, 12], [63, 84, 17], [73, 87, 11], [84, 88, 16], [116, 88, 13], [127, 87, 18], [137, 84, 11], [146, 78, 15]];
const Ice = () => (
  <>
    <g fill="none">
      {[null, 'translate(200 0) scale(-1 1)'].map((flip) => (
        <g key={flip} transform={flip}>
          {[...jets.slice(0, 2), ...spills].map((d) => <path key={d} d={d} strokeWidth="11" />)}
          {[...jets.slice(0, 2), ...spills].map((d) => <path key={d} d={d} stroke="#a5d9f0" strokeWidth="6.500" />)}
          {[...jets.slice(0, 2), ...spills].map((d) => <path key={d} d={d} stroke="#f2fbff" strokeWidth="2.200" strokeDasharray="13 9" />)}
        </g>
      ))}
    </g>
    {icicles.map(([x, y, long]) => <path key={x} d={`M${x - 3.500} ${y - 1} L${x} ${y + long} L${x + 3.500} ${y - 1}Z`} fill="#d5f0fb" strokeWidth="2" />)}
  </>
);

// one side's cobweb, from the top bowl to the basin: its corners, then rings between the threads that join them to the middle
const corners = [[54, 80], [84, 90], [88, 112], [64, 117], [28, 113], [32, 92]];
const middle = [60, 100];
const threads = corners.map(([x, y]) => `M${middle} L${x} ${y}`).join('');
const rings = [0.32, 0.58, 0.84].map((t) => {
  const at = ([x, y], out = t) => [middle[0] + (x - middle[0]) * out, middle[1] + (y - middle[1]) * out];
  return corners.map((corner, i) => {
    const next = corners[(i + 1) % corners.length];
    return `${i ? '' : `M${at(corner)}`} Q${at([(corner[0] + next[0]) / 2, (corner[1] + next[1]) / 2], t * 0.72)} ${at(next)}`;
  }).join('');
}).join('');
const Cobwebs = () => (
  <>
    {[null, 'translate(200 0) scale(-1 1)'].map((flip) => (
      <g key={flip} transform={flip} fill="none">
        <path d={threads + rings} strokeWidth="3.200" opacity="0.4" /><path d={threads + rings} stroke="#ffffff" strokeWidth="1.500" />
      </g>
    ))}
    <path d="M100 36 L64 62 M100 36 L74 63 M100 36 L86 64 M90 43 Q88 48 92 52 M80 50.500 Q81 55 87 56" fill="none" stroke="#fff" strokeWidth="1.500" />
    {/* its spider */}
    <g className="spider"><path d="M150 72 V98" stroke="#fff" strokeWidth="1.500" /><path d="M150 100 l-8 -4 M150 101 l-9 1 M150 103 l-8 5 M150 100 l8 -4 M150 101 l9 1 M150 103 l8 5" strokeWidth="1.800" /><circle cx="150" cy="102" r="4.500" fill={ink} stroke="none" /></g>
  </>
);

export default function Fountain() {
  const { fountain, ground, snow } = useSeason();
  const full = fountain === 'full';
  const frozen = fountain === 'frozen';
  // when there's no water, the bottom of the bowls
  const [inside, wet] = full ? ['#5bb2dd', '#5bb2dd'] : frozen ? ['#c4e8f6', '#c4e8f6'] : ['#b8ab91', '#b8ab91'];
  return (
    <div className={`fountain ${fountain === 'tree' ? '' : 'thing'}`} role="img" aria-label={names[fountain] || 'Fountain, turned off'}>
      <Layer className="dims">
        <path d={lawn} fill={snow === 'deep' ? 'var(--snowfall, #fbfdff)' : ground.lawn} />
        <Bush x={4} y={133} size={0.8} />
        <Bush x={196} y={133} size={0.8} />
        <ellipse className="shadow-day" cx="100" cy="159" rx="104" ry="11" fill={ink} opacity="0.2" stroke="none" />
      </Layer>
      {fountain === 'tree' ? <ChristmasTree Layer={Layer} /> : (
      <>
      {/* the stone is a little lit at night, by the lamps under the water */}
      <Layer className="fountain-lit absolute inset-0">
        {/* basin */}
        <path d="M14 122 V142 Q18 165 100 165 Q182 165 186 142 V122Z" fill="#ddd3bd" />
        <path d="M48 140 V157 M100 144 V163 M152 140 V157" stroke="#b9ad94" strokeWidth="3" />
        <ellipse cx="100" cy="121" rx="93" ry="20" fill="#fff4da" />
        <ellipse cx="100" cy="121" rx="79" ry="13.500" fill={wet} strokeWidth="4" />
        {!full && !frozen && <path d="M24 119 C40 109 160 109 176 119 C150 113 50 113 24 119Z" fill="#988b73" stroke="none" />}
        {frozen && <path d="M36 122 L52 118 L60 123 L78 120 M118 126 L132 121 L150 124 L163 118" fill="none" stroke="#fff" strokeWidth="2.200" />}
        {fountain === 'off' && [[48, 124, 20, '#b5713a'], [122, 127, -15, '#96583a'], [146, 121, 40, '#bf8d47'], [74, 127, -30, '#bf8d47']].map(([x, y, turn, color]) => <ellipse key={x} transform={`translate(${x} ${y}) rotate(${turn})`} rx="6" ry="2.600" fill={color} strokeWidth="1.400" />)}
        {full && <g fill="none" stroke="#c9eefb" strokeWidth="2">
          {[[40, 0], [160, -1], [71, -0.6], [129, -1.500]].map(([x, delay], i) => <ellipse key={x} className="ripple" style={{ animationDelay: `${delay}s` }} cx={x} cy={i < 2 ? 120 : 127} rx="13" ry="3.500" />)}
        </g>}
      </Layer>
      {/* the lamps, and the water glowing around them */}
      {full && <Layer className="glow absolute inset-0">
        <SoftLight id="lamp-water" strength={0.95} color="#ffe9a8" />
        <g stroke="none">
          <ellipse cx="100" cy="121" rx="77" ry="11.500" fill="#7fdcf5" opacity="0.6" />
          {lamps.map(([x, y]) => <ellipse key={x} cx={x} cy={y - 1} rx="19" ry="6" fill="url(#lamp-water)" />)}
          {lamps.map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4" ry="1.700" fill="#fffbe6" />)}
        </g>
      </Layer>}
      {fountain === 'cobwebs' && <Layer className="glow absolute inset-0"><Pool /></Layer>}
      <Layer className="fountain-lit absolute inset-0">
        {/* stem and top bowl */}
        <path d="M86 122 Q94 100 87 82 H113 Q106 100 114 122 Q100 127 86 122Z" fill="#ddd3bd" />
        <path d="M50 65 Q60 88 100 88 Q140 88 150 65Z" fill="#ddd3bd" />
        <ellipse cx="100" cy="65" rx="51" ry="10" fill="#fff4da" />
        <ellipse cx="100" cy="65" rx="41" ry="5.500" fill={inside} strokeWidth="3.500" />
        <path d="M95 66 V46 H105 V66Z" fill="#ddd3bd" strokeWidth="4" />
        <circle cx="100" cy="42" r="6" fill="#ffd25e" strokeWidth="4" />
      </Layer>
      {frozen && <Layer className="water-lit absolute inset-0"><Ice /></Layer>}
      {fountain === 'cobwebs' && <Layer className="fountain-lit absolute inset-0"><Cobwebs /></Layer>}
      {fountain === 'cobwebs' && <Layer className="glow absolute inset-0"><Ooze /></Layer>}
      {snow === 'deep' && <Layer className="fountain-lit absolute inset-0"><SnowCap on={[[95, 37], [105, 37]]} deep={5} line={2.5} /><path d="M10 124 Q18 137 46 141 Q40 134 28 130 Q18 127 10 124Z M190 124 Q182 137 154 141 Q160 134 172 130 Q182 127 190 124Z M84 143 Q100 147 118 143 Q108 140 100 141 Q92 140 84 143Z" fill="var(--snowfall, #fbfdff)" strokeWidth="2.500" /></Layer>}
      {/* the falling water stays bright, lit from below */}
      {full && <Layer className="water-lit absolute inset-0">
        <g className="glow" stroke="none">
          <ellipse cx="100" cy="65" rx="39" ry="4" fill="#7fdcf5" opacity="0.6" />
          <ellipse cx="82" cy="66" rx="15" ry="4" fill="url(#lamp-water)" /><ellipse cx="118" cy="66" rx="15" ry="4" fill="url(#lamp-water)" />
        </g>
        <g className="jets"><Water paths={jets} /></g>
        <Water paths={spills} />
        <SoftLight id="basin-light" strength={0.5} color="#d9f3ee" />
        <g className="glow" fill="url(#basin-light)" stroke="none"><ellipse cx="100" cy="114" rx="112" ry="46" /><ellipse cx="100" cy="56" rx="66" ry="50" /></g>
      </Layer>}
      </>
      )}
      <Layer className="dims absolute inset-0">
        {/* in front */}
        {(fountain === 'tree' ? aroundTree : around).map(([x, y, size]) => <Bush key={x} x={x} y={y} size={size} />)}
      </Layer>
      <style jsx global>{`
        .fountain-lit { filter: var(--dim-sign, none); }
        .water-lit { filter: var(--dim-less, none); }
        .fountain .glow { pointer-events: none; }
        .flow { stroke-dasharray: 5 11; animation: flow 0.7s linear infinite; }
        @keyframes flow { to { stroke-dashoffset: -16; } }
        .ripple { transform-box: fill-box; transform-origin: center; animation: ripple 2s ease-out infinite; }
        @keyframes ripple { from { transform: scale(0.3); opacity: 1; } to { transform: scale(1.25); opacity: 0; } }
        .jets { transform-origin: 100px 64px; transition: transform 0.5s cubic-bezier(0.3, 1.6, 0.5, 1); }
        .fountain:hover .jets { transform: scaleY(1.3); }
        .spider { animation: spider 4s ease-in-out infinite alternate; }
        @keyframes spider { from { transform: translateY(-9px); } to { transform: translateY(3px); } }
        @media (prefers-reduced-motion: reduce) { .spider { animation: none; } .flow, .ripple { animation: none; } .jets { transition: none; } }
      `}</style>
    </div>
  );
}
