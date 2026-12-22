import { links } from '../links';

// One hot air balloon for each contact link, on either side of the name.
// x, top: where it ends up once the town is in view (percent of the screen's width and height), rise: how far below
// that it starts, size: compared to the others. colors: the service's own, from the outside in, then its icon's. mx, my: on a phone, percent of the width and pixels from the name.
const flights = {
  Email: { x: 19, top: 10.5, rise: 21, size: 1.1, mx: 14, my: -112, colors: ['#ea4335', '#fbbc04', '#ea4335', '#ea4335'] },
  GitHub: { x: 11.5, top: 2.5, rise: 11, size: 0.9, mx: 47, my: -130, colors: ['#1f2328', '#8250df', '#1f2328', '#1f2328'] },
  LinkedIn: { x: 4.5, top: 11, rise: 17, size: 1, mx: 82, my: -106, colors: ['#0a66c2', '#ffffff', '#0a66c2', '#0a66c2'] },
  YouTube: { x: 82, top: 8.5, rise: 22.5, size: 1.1, mx: 29, my: 72, colors: ['#ff0000', '#ffffff', '#ff0000', '#ff0000'] },
  X: { x: 89.5, top: 16, rise: 3.5, size: 0.9, mx: 65, my: 66, colors: ['#0f0f10', '#c3c9d1', '#0f0f10', '#0f0f10'] },
  Instagram: { x: 95.5, top: 8.5, rise: 24, size: 1, mx: 89, my: 86, colors: ['#f0287f', '#ffb347', '#f0287f', 'url(#instagram)'] },
};
const ink = '#352a45';

const Balloon = ({ icon, colors: [outer, stripe, center, mark] }) => (
  <svg viewBox="0 0 100 146" className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {mark.startsWith('url') && (<linearGradient id="instagram" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0.05" stopColor="#ff9f3e" />
      <stop offset="0.4" stopColor="#f0287f" />
      <stop offset="1" stopColor="#d0249a" />
    </linearGradient>)}
    <g stroke={ink} strokeWidth="4">
      <path d="M39 104 L42 124 M61 104 L58 124" fill="none" strokeWidth="2.500" />
      <path className="flame" d="M50 121 C43 115 48 111 50 106 C52 111 57 115 50 121Z" fill="#ffb52e" stroke="none" />
      <path d="M50 4 C80 4 96 25 96 48 C96 73 71 86 63 104 H37 C29 86 4 73 4 48 C4 25 20 4 50 4Z" fill={outer} />
      <path d="M50 4 C27 16 20 34 20 50 C20 74 36 88 43 104 H57 C64 88 80 74 80 50 C80 34 73 16 50 4Z" fill={stripe} strokeWidth="2.500" />
      <path d="M50 4 C42 18 38 34 38 50 C38 74 46 90 48 104 H52 C54 90 62 74 62 50 C62 34 58 18 50 4Z" fill={center} strokeWidth="2.500" />
      <circle cx="50" cy="50" r="25" fill="#ffffff" strokeWidth="3.500" />
      <path d="M38 123 H62 L59 142 H41Z" fill="#b9793f" />
      <path d="M41 132 H59" stroke="#7d4c22" strokeWidth="2.500" />
      <path d="M36 123 H64" strokeWidth="5" />
    </g>
    <path d={icon} fill={mark} transform="translate(35.600 35.600) scale(1.2)" />
  </svg>
);

export default function Balloons() {
  return (
    <nav aria-label="Contact">
      {links.map(([name, href, icon], i) => {
        const { x, top, rise, size, mx, my, colors } = flights[name];
        return (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            data-rise={rise}
            className="balloon"
            style={{ '--x': `${x}%`, '--top': `${top}vh`, '--rise': `${rise}vh`, '--size': size, '--mx': `${mx}%`, '--my': `${my}px`, '--bob': `${5 + ((i * 3) % 4) * 0.7}s`, '--late': `${-i * 1.7}s` }}
          >
            <span className="bob"><span className="lift"><Balloon icon={icon} colors={colors} /></span></span>
          </a>
        );
      })}
      <style jsx global>{`
        .balloon { position: absolute; left: var(--mx); top: calc(26px + var(--sky) * 0.5 + var(--my)); width: calc(54px * var(--size)); margin-left: calc(-27px * var(--size)); will-change: transform; }
        .bob, .lift { display: block; }
        .bob { transform-origin: 50% 40%; animation: bob var(--bob) ease-in-out var(--late) infinite alternate; }
        @keyframes bob { from { transform: translateY(-4%) rotate(-1.5deg); } to { transform: translateY(4%) rotate(1.5deg); } }
        /* a burst of flame, and up it goes */
        .lift { transition: transform 0.6s ease-out; }
        .balloon:hover .lift, .balloon:focus-visible .lift { transform: translateY(-7%); }
        .flame { opacity: 0; transition: opacity 0.2s; }
        .balloon:hover .flame, .balloon:focus-visible .flame { opacity: 1; }
        @media (min-width: 768px) {
          .balloon { position: fixed; left: var(--x); top: var(--top); width: calc(8.5vmin * var(--size)); margin-left: calc(-4.25vmin * var(--size)); }
        }
        @media (min-width: 768px) and (prefers-reduced-motion: no-preference) { .balloon { transform: translateY(var(--rise)); } }
        @media (min-width: 768px) and (max-aspect-ratio: 5/4) and (prefers-reduced-motion: no-preference) { .balloon { transform: translateY(calc(var(--rise) * 0.1)); } }
        @media (prefers-reduced-motion: reduce) { .bob { animation: none; } .lift { transition: none; } }
      `}</style>
    </nav>
  );
}
