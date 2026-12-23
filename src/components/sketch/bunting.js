// A pleated half-circle in three colors, for the library's windows and the Fourth of July train. `at`: the middle of its top edge.
const [wide, tall, pleats] = [45, 38, 7];
const spot = (turn, size) => `${(Math.cos(turn) * wide * size).toFixed(1)} ${(Math.sin(turn) * tall * size).toFixed(1)}`;
const turns = Array.from({ length: pleats + 1 }, (_, i) => Math.PI - (Math.PI * i) / pleats);
// each pleat ends in a small curve
const fan = (size) => `M${spot(Math.PI, size)} ${turns.slice(1).map((turn, i) => `Q${spot((turn + turns[i]) / 2, size * 1.1)} ${spot(turn, size)}`).join(' ')}Z`;
const [outer, middle, inner] = [1, 0.72, 0.46].map(fan);
const folds = turns.slice(1, -1).map((turn) => `M${spot(turn, 0.14)} L${spot(turn, 0.98)}`).join(' ');

export default function Bunting({ at: [x, y], ink, size = 1, colors: [edge, band, heart] }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} strokeLinejoin="round">
      <path d={outer} fill={edge} />
      <path d={middle} fill={band} />
      <path d={inner} fill={heart} />
      <path d={folds} fill="none" stroke={ink} strokeWidth={1.5 / size ** 0.5} opacity="0.28" />
      <path d={outer} fill="none" stroke={ink} strokeWidth={3 / size ** 0.8} />
    </g>
  );
}
