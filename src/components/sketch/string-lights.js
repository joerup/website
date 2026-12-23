import SoftLight from './glow';

// How far each swag of wire hangs down, and where its bulbs are along it
const sag = 7;
const spots = [1 / 6, 1 / 2, 5 / 6];

// A string of lights hung from one point to another in even swags; they're off by day, and twinkle gently at night.
// With `colors`, the bulbs take turns with them, and are that color by day too.
export default function StringLights({ id, from: [x1, y1], to: [x2, y2], swags = 6, colors }) {
  const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  const hooks = Array.from({ length: swags + 1 }, (_, i) => at(i / swags));
  const bulbs = hooks.slice(1).flatMap((_, i) => spots.map((t) => {
    const [x, y] = at((i + t) / swags);
    return [x, y + 4 * sag * t * (1 - t)];
  }));
  const wire = hooks.slice(1).map(([x, y], i) => {
    const [px, py] = hooks[i];
    return `Q${(px + x) / 2} ${(py + y) / 2 + sag * 2} ${x} ${y}`;
  }).join(' ');
  return (
    <g>
      {(colors || [undefined]).map((color, i) => <SoftLight key={i} id={`${id}-${i}`} strength={0.6} color={color} />)}
      <path d={`M${x1} ${y1} ${wire}`} fill="none" stroke="#2f2338" strokeWidth="2.200" />
      {bulbs.map(([x, y], i) => (
        <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} style={{ '--beat': `${4.5 + ((i * 7) % 5) * 0.8}s`, '--from': `${-((i * 3.7) % 8)}s`, ...(colors && { '--off': colors[i % colors.length], '--lit': colors[i % colors.length], '--low': colors[i % colors.length] }) }}>
          <g className="glow" stroke="none"><circle className="fairy-light" cy="5" r="17" fill={`url(#${id}-${colors ? i % colors.length : 0})`} /></g>
          <path d="M0 0 V2" stroke="#2f2338" strokeWidth="4" />
          <ellipse className="fairy" cy="5.500" rx="3.300" ry="4.100" stroke="#3b2416" strokeWidth="1.600" />
        </g>
      ))}
      <style jsx global>{`
        .fairy { fill: var(--off, #94887c); transition: fill 0.6s; }
        .night .fairy { fill: var(--lit, #ffe9a8); animation: fairy var(--beat) ease-in-out var(--from) infinite; }
        .night .fairy-light { animation: fairy-light var(--beat) ease-in-out var(--from) infinite; }
        /* each bulb slowly fades a little and comes back, at a speed of its own, taking its glow with it */
        @keyframes fairy { 0%, 100% { fill: var(--lit, #fff0bf); } 50% { fill: var(--low, #dcb76f); } }
        @keyframes fairy-light { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @media (prefers-reduced-motion: reduce) { .night .fairy, .night .fairy-light { animation: none; } }
      `}</style>
    </g>
  );
}
