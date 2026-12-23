// The date under the clock, on three flip cards set into the stone: month, day, year. It follows the clock, so holding that down turns the days too.
const ink = '#352a45';
const [wide, tall] = [26, 18.5];
const places = [0, 1, 2].map((i) => i * (wide + 5));

const write = (leaf, number) => { leaf.querySelector('text').textContent = number; };

// Drops the old top half to show the new one behind it, then lands the new bottom half on the old.
const flip = (tile, number, still) => {
  const [top, bottom, falling, landing] = tile.children;
  const old = top.textContent;
  if (old === number) return;
  [falling, landing].forEach((leaf) => leaf.getAnimations().forEach((animation) => animation.cancel()));
  write(top, number);
  if (!old || still) { write(bottom, number); return; }
  write(bottom, old);
  write(falling, old);
  write(landing, number);
  falling.animate([{ visibility: 'visible', transform: 'scaleY(1)' }, { visibility: 'visible', transform: 'scaleY(0)' }], { duration: 170, easing: 'ease-in' });
  landing.animate([{ visibility: 'visible', transform: 'scaleY(0)' }, { visibility: 'visible', transform: 'scaleY(1)' }], { delay: 170, duration: 200, easing: 'cubic-bezier(0.3, 1.6, 0.6, 1)' })
    .onfinish = () => write(bottom, number);
};

// Done directly on the page, along with the clock's hands.
export const showDate = (root, date) => {
  const numbers = [date.getMonth() + 1, date.getDate(), date.getFullYear() % 100].map((n) => String(n).padStart(2, '0'));
  const calendar = root.querySelector('.calendar');
  if (calendar.dataset.shows === numbers.join('.')) return;
  calendar.dataset.shows = numbers.join('.');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  calendar.querySelectorAll('.tile').forEach((tile, i) => flip(tile, numbers[i], still));
};

// half of a card: the whole thing, cut off at the middle (which is at 0, so that it folds there)
const Leaf = ({ half, className, lettering }) => (
  <g className={className}>
    <g clipPath={`url(#leaf-${half})`}>
      <rect y={-tall / 2} width={wide} height={tall} rx="3" fill={half === 'top' ? '#fffaea' : '#f3e6c8'} />
      <text x={wide / 2} y="5.900" textAnchor="middle" fontSize="16.500" letterSpacing="0.500" fill={ink} style={lettering} />
    </g>
  </g>
);

export default function DateDisplay({ lettering }) {
  return (
    <svg viewBox={`0 0 ${places[2] + wide} ${tall}`} className="calendar floodlit block w-full overflow-visible" aria-hidden="true">
      <clipPath id="leaf-top"><rect x="-1" y={-tall / 2 - 1} width={wide + 2} height={tall / 2 + 1} /></clipPath>
      <clipPath id="leaf-bottom"><rect x="-1" y="0" width={wide + 2} height={tall / 2 + 1} /></clipPath>
      {places.map((x) => (
        <g key={x} transform={`translate(${x} ${tall / 2})`}>
          <g className="tile">
            <Leaf half="top" lettering={lettering} />
            <Leaf half="bottom" lettering={lettering} />
            <Leaf half="top" className="turning" lettering={lettering} />
            <Leaf half="bottom" className="turning" lettering={lettering} />
          </g>
          <path d={`M0 0 H${wide}`} stroke={ink} strokeWidth="0.900" opacity="0.55" />
          <rect y={-tall / 2} width={wide} height={tall} rx="3" fill="none" stroke={ink} strokeWidth="3.600" />
        </g>
      ))}
      <style jsx global>{`
        .turning { visibility: hidden; }
      `}</style>
    </svg>
  );
}
