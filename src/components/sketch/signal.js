import SoftLight from './glow';

// A railroad crossing signal beside the track. Its two red lights take turns flashing for as long as the train is around:
// train.js puts the `warning` class on for that. Drawn on the train's own drawing, around the foot of its post.
const ink = '#3b2416';
const Lamp = ({ x, late }) => (
  <g transform={`translate(${x} 22)`}>
    <g className="board-lit" stroke={ink} strokeWidth="4">
      <circle r="12" fill="#3a3344" />
      <circle r="6.500" fill="#7a2528" strokeWidth="3" />
    </g>
    <g className={`flash ${late ? 'flash-late' : ''}`} stroke="none">
      <circle r="27" fill="url(#signal-light)" />
      <circle r="6" fill="#ff4a3d" />
      <circle cx="-1.800" cy="-2" r="2" fill="#ffc2b8" />
    </g>
  </g>
);

export default function Signal({ x }) {
  return (
    <g transform={`translate(${x} 117) scale(0.85) translate(0 -117)`}>
      <SoftLight id="signal-light" strength={0.75} color="#ff5a48" />
      <g className="dims" stroke={ink} strokeWidth="4">
        <path d="M-12 107 H12 V117 H-12Z" fill="#b8b2aa" />
        <path d="M-3.500 107 V-42 H3.500 V107Z" fill="#d9d5de" />
        <path d="M-18 19.500 H18 V24.500 H-18Z" fill="#d9d5de" />
        {[-45, 45].map((turn) => <path key={turn} transform={`translate(0 -20) rotate(${turn})`} d="M-31 -6 H31 V6 H-31Z" fill="#fff8ea" />)}
      </g>
      <Lamp x={-17} /><Lamp x={17} late />
      <style jsx global>{`
        .flash { opacity: 0; }
        .warning .flash { animation: flash 1s steps(1) infinite; }
        .warning .flash-late { animation-delay: -0.5s; }
        @keyframes flash { 0% { opacity: 1; } 50% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .warning .flash { animation: none; opacity: 1; } }
      `}</style>
    </g>
  );
}
