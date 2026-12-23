// The half-round window at the top of each of the library's bays: panes fanning out from a small one in the middle, in two shades of
// warm glass. `at`: the middle of its sill.
const [wide, tall, panes] = [41, 36, 5];
const spot = (turn, size) => `${(Math.cos(turn) * wide * size).toFixed(1)} ${(Math.sin(turn) * -tall * size).toFixed(1)}`;
const turns = Array.from({ length: panes + 1 }, (_, i) => Math.PI - (Math.PI * i) / panes);
const arch = (size) => `M${spot(Math.PI, size)} A${wide * size} ${tall * size} 0 0 1 ${spot(0, size)}`;
const glass = turns.slice(1).map((turn, i) => `M0 0 L${spot(turns[i], 1)} A${wide} ${tall} 0 0 1 ${spot(turn, 1)}Z`);
const bars = `${turns.slice(1, -1).map((turn) => `M${spot(turn, 0.34)} L${spot(turn, 1)}`).join(' ')} ${arch(0.34)} ${arch(0.7)}`;

export default function Fanlight({ at: [x, y], ink }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* the stone around it */}
      <path d={`M-46 0 V-43 H46 V0Z`} fill="#ead8b0" />
      {glass.map((d, i) => <path key={d} d={d} fill={i % 2 ? '#ffe9ae' : '#ffd77c'} />)}
      <path d={`${arch(0.34)}Z`} fill="#fff3cd" />
      <path d={bars} fill="none" stroke={ink} strokeWidth="2.400" />
      <path d={arch(1)} fill="none" stroke={ink} strokeWidth="7" />
      <path d={arch(1)} fill="none" stroke="#fff4da" strokeWidth="2.600" />
      <path d="M-46 -2.500 H46 V2.500 H-46Z" fill="#fff4da" stroke={ink} strokeWidth="2.600" />
    </g>
  );
}
