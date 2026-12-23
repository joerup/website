import Bush from './bush';

// A small notice board on the grass, about me. It opens up to be read.
const ink = '#3b2416';

export default function Board({ show, lettering }) {
  return (
    <button type="button" className="board block w-full" aria-label="About me" aria-haspopup="dialog" onClick={() => show({ kind: 'about', name: 'About me' })}>
      <svg viewBox="0 0 170 150" className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="3.500" aria-hidden="true">
        <ellipse className="shadow-day" cx="88" cy="146" rx="78" ry="6" fill="#2f5a35" opacity="0.3" stroke="none" />
        <g className="floodlit">
          <path d="M22 30 H32 V146 H22Z M138 30 H148 V146 H138Z" fill="#8a5429" />
          <path d="M14 34 H156 V122 H14Z" fill="#b5783f" />
          <path d="M22 44 H148 V114 H22Z" fill="#dcb27c" strokeWidth="2.500" />
          <path d="M85 14 L156 38 H14Z" fill="#99602f" />
          <path d="M85 2 L166 30 L162 40 L85 14 L8 40 L4 30Z" fill="#cf9354" />
          <text x="85" y="33.500" textAnchor="middle" fontSize="12" letterSpacing="0.800" fill="#fff3cf" stroke={ink} strokeWidth="3" paintOrder="stroke" style={lettering}>ABOUT ME</text>
          <g strokeWidth="2">
            <g transform="rotate(-2 56 79)">
              <path d="M31 51 H79 V108 H31Z" fill="#fff" />
              <image href="/images/home/profile.jpg" x="35" y="55" width="40" height="43" preserveAspectRatio="xMidYMid slice" />
              <circle cx="55" cy="52" r="2.800" fill="#4d8fd1" strokeWidth="1.400" />
            </g>
            <g transform="rotate(2 113 79)">
              <path d="M88 51 H139 V108 H88Z" fill="#fffaf0" />
              <path d="M95 63 H131 M95 71 H128 M95 79 H131 M95 87 H124 M95 95 H129" stroke="#c9bda9" strokeWidth="2.400" />
              <circle cx="113" cy="52" r="2.800" fill="#e8574a" strokeWidth="1.400" />
            </g>
          </g>
        </g>
        <g className="dims"><Bush x={24} y={149} size={0.42} /><Bush x={146} y={149} size={0.46} /></g>
      </svg>
      <style jsx global>{`
        .board { transform-origin: 50% 100%; transition: transform 0.25s ease-out; }
        .board:hover, .board:focus-visible { transform: scale(1.05); }
        @media (prefers-reduced-motion: reduce) { .board { transition: none; } }
      `}</style>
    </button>
  );
}
