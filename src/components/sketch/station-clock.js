// The time to the second, on a seven-segment display at the station. It follows the town's clock.
const [wide, tall] = [9.6, 16.5];
const half = tall / 2;
const t = 1.45; // half as thick as a segment
// a bar with pointed ends, across or down from a point
const across = (x, y) => `M${x + 0.4} ${y} l${t} ${-t} H${x + wide - 0.4 - t} l${t} ${t} l${-t} ${t} H${x + 0.4 + t}Z`;
const down = (x, y) => `M${x} ${y + 0.4} l${t} ${t} V${y + half - 0.4 - t} l${-t} ${t} l${-t} ${-t} V${y + 0.4 + t}Z`;
// clockwise from the top, then the one in the middle
const segments = [across(0, 0), down(wide, 0), down(wide, half), across(0, tall), down(0, half), down(0, 0), across(0, half)];
const lit = ['012345', '12', '01346', '01236', '1256', '02356', '023456', '012', '0123456', '012356'];

// where each digit goes, with extra room for a colon after every two
const step = wide + 5;
const places = [0, 1, 2, 3, 4, 5].map((i) => i * step + Math.floor(i / 2) * 4);
const full = places[5] + wide;

// Lights the segments for a time, given in seconds since midnight. Done directly on the page, along with the clock's hands.
export const showTime = (display, seconds) => {
  const minutes = Math.floor(seconds / 60);
  const hour = Math.floor(minutes / 60) % 12 || 12;
  const digits = String(hour).padStart(2, ' ') + [minutes, Math.floor(seconds)].map((n) => String(n % 60).padStart(2, '0')).join('');
  if (display.dataset.shows === digits) return;
  display.dataset.shows = digits;
  display.querySelectorAll('.digit').forEach((digit, n) => {
    [...digit.children].forEach((segment, i) => segment.classList.toggle('on', digits[n] !== ' ' && lit[digits[n]].includes(i)));
  });
};

export default function StationClock({ x, y }) {
  return (
    <g className="station-clock" stroke="none">
      {/* leaning a little, like the real ones */}
      <g transform={`translate(${x - full / 2 + 0.7} ${y - tall / 2}) skewX(-5)`}>
        {places.map((at) => <g key={at} className="digit" transform={`translate(${at} 0)`}>{segments.map((d) => <path key={d} className="segment" d={d} />)}</g>)}
        {[1, 3].map((i) => [0.3, 0.7].map((down) => <circle key={`${i} ${down}`} cx={(places[i] + wide + places[i + 1]) / 2} cy={tall * down} r="1.600" className="colon" fill="#ff9a3c" />))}
      </g>
      <style jsx global>{`
        .segment { fill: #ff9a3c; opacity: 0.11; }
        .segment.on, .colon { opacity: 0.78; }
      `}</style>
    </g>
  );
}
