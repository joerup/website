// The name, written in clouds: every letter is a line of overlapping puffs.

// Points along a straight line or part of an ellipse (degrees run clockwise from the right), about a puff apart
const gap = 17;
const spread = (length, point) => {
  const count = Math.max(2, Math.round(length / gap));
  return Array.from({ length: count + 1 }, (_, i) => point(i / count));
};
const line = (x1, y1, x2, y2) => spread(Math.hypot(x2 - x1, y2 - y1), (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
const arc = (cx, cy, rx, ry, from, to) => {
  const length = (Math.abs(to - from) / 360) * Math.PI * (rx + ry);
  return spread(length, (t) => {
    const angle = ((from + (to - from) * t) * Math.PI) / 180;
    return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
  });
};

// Each letter is 100 tall: [width, ...strokes]
const bowl = [line(0, 0, 0, 100), line(0, 0, 30, 0), arc(30, 28, 30, 28, -90, 90), line(30, 56, 0, 56)];
const letters = {
  J: [48, line(48, 0, 48, 70), arc(24, 70, 24, 30, 0, 170)],
  O: [80, arc(40, 50, 40, 50, 0, 360)],
  E: [54, line(0, 0, 0, 100), line(0, 0, 54, 0), line(0, 50, 46, 50), line(0, 100, 54, 100)],
  R: [60, ...bowl, line(30, 56, 60, 100)],
  U: [66, line(0, 0, 0, 64), arc(33, 64, 33, 36, 180, 0), line(66, 64, 66, 0)],
  P: [60, ...bowl],
  T: [70, line(0, 0, 70, 0), line(35, 0, 35, 100)],
  0: [80, arc(40, 50, 40, 50, 0, 360)],
  4: [70, line(48, 0, 0, 66), line(0, 66, 70, 66), line(48, 0, 48, 100)],
  S: [60, arc(30, 26, 28, 26, -25, -270), arc(30, 76, 30, 24, -90, 155)],
};

const sizes = [13.5, 18, 14, 16.5, 19, 13, 17];
const write = (name) => {
  let x = 0;
  let n = 0;
  const written = [];
  [...name].forEach((letter) => {
    if (letter === ' ') { x += 50; return; }
    const [width, ...strokes] = letters[letter];
    const puffs = [];
    strokes.flat().forEach(([px, py]) => {
      const r = sizes[n % sizes.length];
      // nudged off the line a little, so the edges are uneven
      const cx = x + px + ((n * 5) % 7) * 0.6 - 1.8;
      const cy = py + ((n * 3) % 5) - 2;
      puffs.push(`M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`);
      n += 1;
    });
    written.push(puffs.join(''));
    x += width + 64;
  });
  return { letters: written, width: x - 64 };
};
const full = write('JOE RUPERTUS');
// on a phone it's two lines, each centered
const [first, last] = [write('JOE'), write('RUPERTUS')];
const lines = 168; // from one line to the next

// The letters puff up one after another when the page opens. `after` is how many came before this line.
const Letters = ({ of, after = 0 }) => of.letters.map((d, i) => (
  // a little see-through, so the sky shows
  <path key={i} className="puffs" d={d} fill="#fff" opacity="0.75" style={{ animationDelay: `${0.25 + (after + i) * 0.09}s` }} />
));

// one line of anything else, as long as `letters` has what it needs
export const CloudWord = ({ children, className = '' }) => {
  const word = write(children);
  return <svg viewBox={`-24 -24 ${word.width + 48} 152`} className={className} role="img" aria-label={children}><Letters of={word} /></svg>;
};

export default function CloudName() {
  return (
    <>
      <svg viewBox={`-24 -24 ${full.width + 48} 152`} className="cloud-name hidden md:block" role="img" aria-label="Joe Rupertus">
        <Letters of={full} />
      </svg>
      <svg viewBox={`-24 -24 ${last.width + 48} ${152 + lines}`} className="cloud-name md:hidden" role="img" aria-label="Joe Rupertus">
        <g transform={`translate(${(last.width - first.width) / 2} 0)`}><Letters of={first} /></g>
        <g transform={`translate(0 ${lines})`}><Letters of={last} after={first.letters.length} /></g>
      </svg>
    </>
  );
}
