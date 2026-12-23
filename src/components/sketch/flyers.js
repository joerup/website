// The rare visitors to the night sky at Christmas and Halloween (sky-life.js sends them across). They're only shadows, barely
// darker than the sky, so they're hard to spot until they cross the moon. Both are drawn facing right.
const Reindeer = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path fill="none" strokeWidth="3" d="M8 4 L19 9 M4 6 L13 15 M-9 4 L-20 10 M-6 6 L-14 15 M15 -13 L11 -25 M13 -18 L6 -22 M17 -13 L20 -25 M18.500 -18 L25 -22" />
    <path d="M-14 -1 C-14 -8 -4 -8 6 -7 L14 -15 L25 -12 Q28 -9 25 -6.500 L18 -6 L13 4 C8 7 -8 6 -12 5Z" />
  </g>
);

const Sleigh = () => (
  <svg viewBox="0 0 232 88">
    <path fill="none" strokeWidth="1.500" d="M78 44 Q94 54 108 50 T152 44 T196 38" />
    <Reindeer x={112} y={52} /><Reindeer x={156} y={46} /><Reindeer x={200} y={40} />
    {/* the sack, its driver with his hat blown back, and the sleigh on its runners */}
    <path d="M16 44 C10 26 22 21 26 15 L36 15 C40 22 44 28 42 46Z" />
    <path d="M47 50 C46 36 52 31 60 31 C68 33 71 42 69 52Z M52 22 C50 32 58 38 66 33 C70 28 68 22 66 17Z M51 20 C52 9 44 7 38 12 C44 1 62 3 67 17Z" />
    <circle cx="37" cy="13" r="3" /><path fill="none" strokeWidth="4" d="M64 38 L78 45" />
    <path d="M10 40 C8 30 20 28 22 37 L26 48 H66 C72 48 72 40 78 37 C85 35 86 44 81 52 C76 64 66 67 54 67 H28 C16 66 12 54 10 40Z" />
    <path fill="none" strokeWidth="3" d="M30 67 V77 M60 67 V77 M16 78 H74 Q88 77 86 66" />
  </svg>
);

const Witch = () => (
  <svg viewBox="-6 -18 136 108">
    <path d="M60 36 C46 34 34 42 12 34 C18 50 34 62 54 66Z" />
    <path fill="none" strokeWidth="4" d="M24 73 L124 60 M80 62 L92 76 L101 73 M72 44 L98 61" />
    <path d="M32 67 L4 62 L-2 74 L6 88 L34 78Z" />
    <path d="M54 66 C48 50 54 36 66 34 L78 36 C80 48 86 56 94 62 C82 68 66 70 54 66Z" />
    <path d="M66 20 C56 24 55 34 60 41 C66 40 70 34 70 28Z M66 26 C66 16 82 14 85 22 L94 27 L85 30 C82 38 66 37 66 26Z" />
    <path d="M60 17 C62 4 58 -8 44 -14 C64 -16 80 -2 85 13Z M52 20 Q72 22 94 12 Q74 9 52 20Z" />
  </svg>
);

// size: how wide, as a share of the screen's shorter side, and at least how many pixels. A crossing takes `seconds` on a wide screen.
export const flyers = {
  sleigh: { Drawing: Sleigh, size: [0.15, 88], seconds: [15, 19] },
  witch: { Drawing: Witch, size: [0.08, 50], seconds: [13, 17] },
};
