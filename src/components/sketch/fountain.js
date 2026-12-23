import Bush from './bush';
import SoftLight from './glow';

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

export default function Fountain() {
  return (
    <div className="thing fountain" role="img" aria-label="Fountain">
      <Layer className="dims">
        <path d={lawn} fill="#93cc78" />
        <Bush x={4} y={133} size={0.8} />
        <Bush x={196} y={133} size={0.8} />
        <ellipse className="shadow-day" cx="100" cy="159" rx="104" ry="11" fill={ink} opacity="0.2" stroke="none" />
      </Layer>
      {/* the stone is a little lit at night, by the lamps under the water */}
      <Layer className="fountain-lit absolute inset-0">
        {/* basin */}
        <path d="M14 122 V142 Q18 165 100 165 Q182 165 186 142 V122Z" fill="#ddd3bd" />
        <path d="M48 140 V157 M100 144 V163 M152 140 V157" stroke="#b9ad94" strokeWidth="3" />
        <ellipse cx="100" cy="121" rx="93" ry="20" fill="#fff4da" />
        <ellipse cx="100" cy="121" rx="79" ry="13.500" fill="#5bb2dd" strokeWidth="4" />
        <g fill="none" stroke="#c9eefb" strokeWidth="2">
          {[[40, 0], [160, -1], [71, -0.6], [129, -1.500]].map(([x, delay], i) => <ellipse key={x} className="ripple" style={{ animationDelay: `${delay}s` }} cx={x} cy={i < 2 ? 120 : 127} rx="13" ry="3.500" />)}
        </g>
      </Layer>
      {/* the lamps, and the water glowing around them */}
      <Layer className="glow absolute inset-0">
        <SoftLight id="lamp-water" strength={0.95} color="#ffe9a8" />
        <g stroke="none">
          <ellipse cx="100" cy="121" rx="77" ry="11.500" fill="#7fdcf5" opacity="0.6" />
          {lamps.map(([x, y]) => <ellipse key={x} cx={x} cy={y - 1} rx="19" ry="6" fill="url(#lamp-water)" />)}
          {lamps.map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4" ry="1.700" fill="#fffbe6" />)}
        </g>
      </Layer>
      <Layer className="fountain-lit absolute inset-0">
        {/* stem and top bowl */}
        <path d="M86 122 Q94 100 87 82 H113 Q106 100 114 122 Q100 127 86 122Z" fill="#ddd3bd" />
        <path d="M50 65 Q60 88 100 88 Q140 88 150 65Z" fill="#ddd3bd" />
        <ellipse cx="100" cy="65" rx="51" ry="10" fill="#fff4da" />
        <ellipse cx="100" cy="65" rx="41" ry="5.500" fill="#5bb2dd" strokeWidth="3.500" />
        <path d="M95 66 V46 H105 V66Z" fill="#ddd3bd" strokeWidth="4" />
        <circle cx="100" cy="42" r="6" fill="#ffd25e" strokeWidth="4" />
      </Layer>
      {/* the falling water stays bright, lit from below */}
      <Layer className="water-lit absolute inset-0">
        <g className="glow" stroke="none">
          <ellipse cx="100" cy="65" rx="39" ry="4" fill="#7fdcf5" opacity="0.6" />
          <ellipse cx="82" cy="66" rx="15" ry="4" fill="url(#lamp-water)" /><ellipse cx="118" cy="66" rx="15" ry="4" fill="url(#lamp-water)" />
        </g>
        <g className="jets"><Water paths={jets} /></g>
        <Water paths={spills} />
        <SoftLight id="basin-light" strength={0.5} color="#d9f3ee" />
        <g className="glow" fill="url(#basin-light)" stroke="none"><ellipse cx="100" cy="114" rx="112" ry="46" /><ellipse cx="100" cy="56" rx="66" ry="50" /></g>
      </Layer>
      <Layer className="dims absolute inset-0">
        {/* in front */}
        {[[-14, 161, 0.95], [214, 161, 0.95], [36, 183, 0.78], [164, 183, 0.78], [100, 189, 0.62]].map(([x, y, size]) => <Bush key={x} x={x} y={y} size={size} />)}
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
        @media (prefers-reduced-motion: reduce) { .flow, .ripple { animation: none; } .jets { transition: none; } }
      `}</style>
    </div>
  );
}
