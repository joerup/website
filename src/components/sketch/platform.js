import StationClock from './station-clock';

// The little platform the train stops at, just behind the track. Drawn on the train's own drawing (train.js).
const ink = '#3b2416';
export default function Platform({ lettering }) {
  return (
    <>
      <g className="dims" stroke={ink} strokeWidth="4">
        {/* a boarded top on a brick edge, seen from the same angle as the track: straight on, from slightly above, with the boards square to the rails like the ties */}
        <path d="M84 91 H290 V108 H84Z" fill="#d79a5a" />
        <path d={Array.from({ length: 11 }, (_, i) => `M${101.2 + i * 17.17} 93 V106`).join(' ')} stroke="#a86b3a" strokeWidth="2" />
        <path d="M84 108 H290 V117 H84Z" fill="#b8614a" />
        <path d={Array.from({ length: 9 }, (_, i) => `M${104.6 + i * 20.6} 110 V115`).join(' ')} stroke="#7e3a2b" strokeWidth="2" />
        {/* a bench */}
        <path d="M137 100 V86 M170 100 V86" strokeWidth="5" />
        <path d="M131 68 H176 V76 H131Z M129 81 H178 V88 H129Z" fill="#c68a50" strokeWidth="3" />
        {/* the roof on its posts */}
        <path d="M112 100 V-24 M262 100 V-24" strokeWidth="10" />
        <path d="M112 99 V-24 M262 99 V-24" stroke="#4f9d92" strokeWidth="4" />
        <g transform="translate(0 -18)">
          <path d="M112 14 L126 -2 M262 14 L248 -2" strokeWidth="4" />
          <path d="M104 -34 H270 L286 -12 H88Z" fill="#5fb0a4" />
          <path d="M137 -33 L127 -13 M187 -33 V-13 M237 -33 L247 -13" stroke="#3f857b" strokeWidth="2.500" />
          {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${88 + i * 18} -12 h18 v5 q0 8 -9 8 q-9 0 -9 -8Z`} fill={i % 2 ? '#5fb0a4' : '#fff4da'} strokeWidth="3" />)}
        </g>
      </g>
      <g className="board-lit" stroke={ink} strokeWidth="3.500">
        {/* the name, standing on the roof */}
        <path d="M150 -50 V-58 M224 -50 V-58" />
        <path d="M131 -82 H243 V-57 H131Z" fill="#a4683a" />
        <text x="187.700" y="-63.500" textAnchor="middle" fontSize="17" letterSpacing="1.500" fill="#fff3cf" strokeWidth="3" paintOrder="stroke" style={lettering}>STATION</text>
        {/* the time, kept by train.js */}
        <path d="M155 -18 V-10 M219 -18 V-10" />
        <path d="M131 -12 H243 V13 H131Z" fill="#1d1529" />
      </g>
      <StationClock x={187} y={0.5} />
    </>
  );
}
