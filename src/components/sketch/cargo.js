// What the train carries behind its engine: coal, but gold for St. Patrick's Day and painted eggs for Easter. The sides of the car hide the
// bottom of the heap.
const coins = [[252, 59], [265, 53], [278, 59], [244, 67], [257, 66], [271, 66], [285, 67], [250, 74], [264, 73], [278, 74]];
const eggs = [
  [265, 56, 6, '#ffc9a3', 'dots'], [252, 62, -16, '#ffe48f', 'band'], [278, 62, 14, '#a9d6f5', 'zigzag'],
  [244, 71, -10, '#a8dfc0', 'dots'], [258, 70, 8, '#f8bccd', 'zigzag'], [271, 70, -6, '#cdbdf0', 'band'], [285, 71, 12, '#ffe48f', 'dots'],
];
const painted = {
  band: <path d="M-6.500 -1.500 H6.500 M-6 3 H6" />,
  zigzag: <path d="M-6.500 2 L-3.500 -2 L0 2 L3.500 -2 L6.500 2" />,
  dots: <path d="M-3 -3.500 V-3.400 M3 -2.500 V-2.400 M0 2 V2.100 M-4 3 V3.100 M4 3.500 V3.600" strokeWidth="3" />,
};

export default function Cargo({ of }) {
  if (of === 'gold') {
    return (
      <>
        <path d="M237 76 Q238 62 249 60 Q254 48 265 47 Q277 48 281 60 Q291 62 291 76Z" fill="#e0a52e" />
        {coins.map(([x, y]) => (
          <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
            <circle r="7" fill="#ffd452" strokeWidth="2.200" /><circle r="3.800" fill="none" stroke="#d9982a" strokeWidth="1.500" /><path d="M-4.300 -2.600 Q-3 -4.600 -0.800 -5" fill="none" stroke="#fff6cf" strokeWidth="1.600" />
          </g>
        ))}
      </>
    );
  }
  if (of === 'eggs') {
    return eggs.map(([x, y, tilt, color, pattern]) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <path d="M0 -10.500 C5 -10.500 8 -3 8 1.500 C8 6.500 4.500 9.500 0 9.500 C-4.500 9.500 -8 6.500 -8 1.500 C-8 -3 -5 -10.500 0 -10.500Z" fill={color} strokeWidth="2.400" />
        <g fill="none" stroke="#fffaf0" strokeWidth="2">{painted[pattern]}</g>
      </g>
    ));
  }
  return <path d="M237 76 Q238 63 249 66 Q254 54 266 61 Q279 54 283 66 Q291 66 291 76Z" fill="#4a4458" />;
}
