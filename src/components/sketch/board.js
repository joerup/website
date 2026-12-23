import SoftLight from './glow';
import Era from './era';
import Princeton from './princeton';

// A small notice board on the grass, about me. It opens up to be read. (On a phone it's already open, at the end of the page: AboutGround in popup.js.)
const ink = '#3b2416';

// Everything pinned to it is where it is in the pop-up (About in popup.js), measured in the pop-up's own pixels and
// shrunk to fit. The outlines are thicker, to match the rest of the town. Each line of the note: [how far down, how long].
const lines = [197, 390].flatMap((top, i) => [[361, 368, 378, 360, 373, 369, 194], [380, 377, 381, 379, 362, 364, 235]][i].map((width, n) => [Math.round(top + 25.6 * (n + 0.5)), width]));
const Pin = ({ x, y, color }) => <circle cx={x} cy={y} r="13" fill={color} strokeWidth="7" />;

// (each layer is dimmed as a whole: Safari doesn't dim part of a drawing)
const Layer = ({ className = '', children }) => (
  <svg viewBox="0 0 170 150" className={`block w-full overflow-visible ${className}`} strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="3.500" aria-hidden="true">{children}</svg>
);

export default function Board({ show, lettering }) {
  return (
    <button type="button" className="board relative block w-full" aria-label="About" aria-haspopup="dialog" onClick={() => show({ kind: 'about', name: 'About' })}>
      <Layer>
        <ellipse className="shadow-day" cx="88" cy="146" rx="78" ry="6" fill="var(--shadow)" opacity="0.3" stroke="none" />
      </Layer>
      <Layer className="board-lit absolute inset-0">
          <path d="M24 100 H34 V146 H24Z M136 100 H146 V146 H136Z" fill="#8a5429" />
          <g transform="translate(9 2) scale(0.19)" strokeWidth="17">
            <path d="M0 88 H800 V700 H0Z" fill="#b5783f" />
            <path d="M25 112 H775 V675 H25Z" fill="#dcb27c" strokeWidth="11" />
            <path d="M400 18 L781 90 H19Z" fill="#99602f" />
            <path d="M400 2 L805 74 L796 92 L400 26 L4 92 L-5 74Z" fill="#cf9354" strokeWidth="11" />
            <text x="402" y="83" textAnchor="middle" fontSize="50" letterSpacing="3" fill="#fff3cf" stroke={ink} strokeWidth="13" paintOrder="stroke" style={lettering}>ABOUT</text>
            <g strokeWidth="9">
              <g transform="rotate(-2.5 163 255)">
                <path d="M48 140 H278 V370 H48Z" fill="#fff" />
                <image href="/images/home/profile.jpg" x="61" y="153" width="204" height="204" />
                <Pin x={163} y={141} color="#4d8fd1" />
              </g>
              <g transform="rotate(2 163 511)">
                <path d="M48 396 H278 V626 H48Z" fill="#fff" />
                <image href="/images/home/photo-goldengate.jpg" x="61" y="409" width="204" height="204" />
                <Pin x={163} y={397} color="#ffd25e" />
              </g>
              <g transform="rotate(0.6 532 383)">
                <path d="M312 170 H752 V596 H312Z" fill="#fffaf0" />
                <path d={lines.map(([y, width]) => `M341 ${y} h${width - 8}`).join(' ')} stroke="#c9bda9" />
                <Pin x={532} y={171} color="#e8574a" />
                <g transform="translate(375 590)"><Era outline={8} /></g>
                <g transform="translate(588 556)"><Princeton lettering={lettering} outline={7} /></g>
              </g>
            </g>
          </g>
      </Layer>
      <Layer className="absolute inset-0">
        {/* softly lit at night, from edge to edge */}
        <g className="glow" stroke="none">
          <SoftLight id="board-light" strength={0.3} />
          <path d="M9 135 V20 L8 16 L85 2 L162 16 L161 20 V135Z" fill="#ffdf94" opacity="0.13" />
          <ellipse cx="85" cy="78" rx="135" ry="108" fill="url(#board-light)" />
        </g>
      </Layer>
      <style jsx global>{`
        .board-lit { filter: var(--dim-less, none); }
        .board { transform-origin: 50% 100%; transition: transform 0.25s ease-out; }
        .board:hover, .board:focus-visible { transform: scale(1.015); }
        @media (prefers-reduced-motion: reduce) { .board { transition: none; } }
      `}</style>
    </button>
  );
}
