import SnowCap from './snow-cap';

// The little platform the train stops at, just behind the track. Drawn on the train's own drawing (train.js), which has its
// sign and departure board on a brighter layer, and what's lit up on the board on another (Departures below).
export default function Platform() {
  return (
    <g strokeWidth="4">
        {/* a boarded top on a brick edge, seen from the same angle as the track: straight on, from slightly above, with the boards square to the rails like the ties */}
        <path d="M84 91 H290 V108 H84Z" fill="#d79a5a" />
        <path d={Array.from({ length: 11 }, (_, i) => `M${101.2 + i * 17.17} 93 V106`).join(' ')} stroke="#a86b3a" strokeWidth="2" />
        <path d="M84 108 H290 V117 H84Z" fill="#b8614a" />
        <path d={Array.from({ length: 9 }, (_, i) => `M${104.6 + i * 20.6} 110 V115`).join(' ')} stroke="#7e3a2b" strokeWidth="2" />
        {/* a bench */}
        <path d="M137 100 V86 M170 100 V86" strokeWidth="5" />
        <path d="M131 68 H176 V76 H131Z M129 81 H178 V88 H129Z" fill="#c68a50" strokeWidth="3" />
        {/* the roof on its posts, with pointed boards along its edge like an old railway canopy's */}
        <path d="M112 100 V-24 M262 100 V-24" strokeWidth="10" />
        <path d="M112 99 V-24 M262 99 V-24" stroke="#717a9c" strokeWidth="4" />
        <path d="M112 -4 L126 -20 M262 -4 L248 -20" strokeWidth="4" />
        <path d="M104 -52 H270 L286 -30 H88Z" fill="#5b6488" />
        <path d="M137 -51 L127 -31 M187 -51 V-31 M237 -51 L247 -31" stroke="#434a69" strokeWidth="2.500" />
        <path d={Array.from({ length: 18 }, (_, i) => `M${88 + i * 11} -30 h11 v9 l-5.500 6 l-5.500 -6Z`).join(' ')} fill="#fff4da" strokeWidth="2.500" />
        <SnowCap on={[[104, -52], [270, -52]]} deep={7} line={3} ink="#3b2416" />
    </g>
  );
}

export const StationSigns = ({ lettering }) => (
  <g strokeWidth="3.500">
        {/* what's inside, on the front of the roof */}
        <path d="M131 -59 H243 V-38 H131Z" fill="#a4683a" />
        <text x="187.500" y="-43.800" textAnchor="middle" fontSize="13" letterSpacing="0.800" fill="#fff3cf" strokeWidth="3" paintOrder="stroke" style={lettering}>EXPERIENCE</text>
        {/* the departure board, hanging from the roof */}
        <path d="M140 -20 V-6 M234 -20 V-6" />
        <path d="M124 -7 H250 V40 H124Z" fill="#1d1529" />
  </g>
);

// What's on the board: too small to read, but it's four rows like the real one (timetable.js), in dashes for letters. Each row has a
// logo, how long its name is, and the color of its status.
const rows = [['#ffffff', 40, '#7fdc7c'], ['#f0c23c', 32, '#b06f30'], ['#5b86f0', 44, '#b06f30'], ['#8fd0ff', 35, '#6db8f7']];
export const Departures = () => (
  <g className="departing" fill="none" strokeLinecap="butt" strokeWidth="3.600">
    {rows.map(([logo, long, status], i) => (
      <g key={logo} transform={`translate(0 ${2 + i * 9.8})`}>
        <path d="M130 0 h5" stroke={logo} strokeWidth="5" />
        <path d={`M140 0 h${long}`} stroke="#ff9a3c" strokeDasharray="2.600 1.200" />
        <path d="M191 0 h22.500" stroke="#ffd9a3" strokeDasharray="2.600 1.200" />
        <path d="M222 0 h21.500" stroke={status} strokeDasharray="2.600 1.200" />
      </g>
    ))}
  </g>
);
