import SoftLight from './glow';

// Street lamps: one at each front corner of the library, and one on each side where the paths lead off.
// All of them stand on the grass, clear of the paths (cobbles.js). [x, y, size] of each foot, in the scene's own units: 1200 x 675, or 400 x 1500 on a phone
const desktop = [[423, 567, 1], [777, 567, 1], [2, 597, 1.12], [1198, 597, 1.12]];
const phone = [[17, 876, 0.9], [383, 876, 0.9], [17, 1331, 0.95], [383, 1331, 0.95]];
const ink = '#352a45';

const Lamps = ({ id, size, at, className }) => {
  const layer = (lit, children) => (
    <svg viewBox={`0 0 ${size}`} className={`w-full overflow-visible ${lit ? 'absolute inset-0' : 'dims'} ${className}`} stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {children}
    </svg>
  );
  const each = (lamp) => at.map(([x, y, scale]) => <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(${scale})`}>{lamp}</g>);
  return (
    <>
      {layer(false, each(
        <>
          <ellipse className="shadow-day" cx="4" cy="1" rx="20" ry="4.500" fill="#2f5a35" opacity="0.3" stroke="none" />
          <path d="M-3.200 -20 V-104 H3.200 V-20Z M-5.500 -64 H5.500 V-58 H-5.500Z" fill="#4d6b69" />
          <path d="M-11 0 V-7 H-7 L-5 -24 H5 L7 -7 H11 V0Z M-8 -110 H8 V-103 H-8Z" fill="#4d6b69" />
          <path d="M-17 -137 L-8 -149 H8 L17 -137Z" fill="#4d6b69" />
          <circle cy="-153" r="3.500" fill="#ffd25e" strokeWidth="3" />
        </>,
      ))}
      {layer(true, (
        <>
          <SoftLight id={id} strength={0.34} />
          {each(
            <>
              <g className="glow" fill={`url(#${id})`} stroke="none"><circle cy="-123" r="80" /><ellipse cy="2" rx="100" ry="22" /></g>
              <path className="lantern" d="M-8 -110 L-13 -137 H13 L8 -110Z" />
              <path d="M-3 -110 L-4.500 -137 M3 -110 L4.500 -137" strokeWidth="2" />
            </>,
          )}
        </>
      ))}
    </>
  );
};

export default function StreetLamps() {
  return (
    <>
      <Lamps id="lamp" size="1200 675" at={desktop} className="hidden md:block" />
      <Lamps id="lamp-phone" size="400 1500" at={phone} className="block md:hidden" />
      <style jsx global>{`
        .lantern { fill: #f3f1dc; transition: fill 0.6s; }
        .night .lantern { fill: #f7d98c; }
      `}</style>
    </>
  );
}
