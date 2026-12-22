import { useEffect, useState } from 'react';

const ink = '#352a45';

// The visitor's own time, as their device tells it; San Francisco's if it doesn't know its time zone.
const readTime = () => {
  const now = new Date();
  if (Intl.DateTimeFormat().resolvedOptions().timeZone) return now;
  return new Date(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
};

const Hand = ({ angle, ...line }) => (
  <line x1="0" {...line} x2="0" className="hand" style={{ transform: `rotate(${angle}deg)` }} />
);

export default function ClockTower() {
  // unknown until the page is open in a browser, so the hands appear then
  const [time, setTime] = useState(null);
  useEffect(() => {
    let timer;
    const tick = () => {
      setTime(readTime());
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  const seconds = time ? time.getHours() * 3600 + time.getMinutes() * 60 + time.getSeconds() : 0;
  return (
    <div className="thing clock-tower" role="img" aria-label={time ? `Clock tower: ${time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Clock tower'}>
      <svg viewBox="0 0 120 450" className="block w-full overflow-visible" stroke={ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <ellipse className="hidden md:inline" cx="60" cy="442" rx="66" ry="9" fill="#2f5a35" opacity="0.28" stroke="none" />
        {/* shaft, with a door at the bottom */}
        <path d="M22 196 H98 V424 H22Z" fill="#a4a8b0" />
        <path d="M32 214 H42 M80 232 H89 M32 262 H41 M79 284 H88 M32 312 H42 M80 350 H88 M31 372 H38" stroke="#858a94" strokeWidth="4" />
        {[218, 270].map((y) => <path key={y} d={`M53 ${y + 28} V${y + 9} Q53 ${y} 60 ${y} Q67 ${y} 67 ${y + 9} V${y + 28}Z`} fill="#ffd97a" strokeWidth="4.500" />)}
        <g transform="translate(0 -6)">
        <path d="M17 328 H103 V339 H17Z" fill="#fff4da" strokeWidth="5" />
        {/* the lit room inside, then the two doors, each hinged on its outer edge */}
        <g className="tower-door">
          <path d="M42 430 V384 Q42 364 60 364 Q78 364 78 384 V430Z" fill="#f2b75c" strokeWidth="5" />
          <path d="M60 367 V378" strokeWidth="2" />
          <circle cx="60" cy="384" r="10" fill="#ffe9a8" opacity="0.7" stroke="none" />
          <circle cx="60" cy="382" r="4" fill="#fffaea" strokeWidth="2" />
          <path d="M45 428 V420 H52 V412 H59 V404 H66 V396 H75.500 V428Z" fill="#b9793f" strokeWidth="2.500" />
          <g className="leaf leaf-left">
            <path d="M42 430 V384 Q42 364 60 364 V430Z" fill="#a8703f" strokeWidth="4" />
            <circle cx="54" cy="402" r="1.800" fill="#ffd25e" strokeWidth="2" />
          </g>
          <g className="leaf leaf-right">
            <path d="M78 430 V384 Q78 364 60 364 V430Z" fill="#a8703f" strokeWidth="4" />
            <circle cx="66" cy="402" r="1.800" fill="#ffd25e" strokeWidth="2" />
          </g>
        </g>
        <path d="M15 428 H105 V439 H15Z M8 439 H112 V450 H8Z" fill="#d5d3cb" strokeWidth="5" />
        </g>
        {/* belfry */}
        <path d="M26 66 H94 V108 H26Z" fill="#a4a8b0" />
        <path d="M38 105 V88 Q38 74 60 74 Q82 74 82 88 V105Z" fill="#474653" strokeWidth="4.500" />
        <g className="bell" strokeWidth="4">
          <circle cx="60" cy="101" r="3.500" fill="#d99a3a" />
          <path d="M47 99 Q52 95 52 88 Q52 80 60 80 Q68 80 68 88 Q68 95 73 99Z" fill="#ffd25e" />
        </g>
        {/* roof */}
        <path d="M60 20 V8" />
        <circle cx="60" cy="7" r="5" fill="#ffd25e" strokeWidth="4.500" />
        <path d="M60 18 Q70 48 106 66 H14 Q50 48 60 18Z" fill="#5d7fa8" />
        {/* the clock */}
        <path d="M18 112 H102 V194 H18Z" fill="#b9bdc4" />
        <path d="M12 104 H108 V115 H12Z M12 190 H108 V201 H12Z" fill="#fff4da" strokeWidth="5" />
        <g transform="translate(60 152.500)">
          <circle r="33" fill="#ffd25e" />
          <circle r="27.500" fill="#fffaea" strokeWidth="4" />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M0 -22 V${i % 3 ? -21 : -19}`} transform={`rotate(${i * 30})`} strokeWidth={i % 3 ? 2.4 : 3.6} />
          ))}
          {time && (
            <>
              <Hand angle={seconds / 120} y1="0" y2="-11.500" strokeWidth="5" />
              <Hand angle={seconds / 10} y1="0" y2="-18.500" strokeWidth="3.600" />
              <Hand angle={seconds * 6} y1="5" y2="-19" strokeWidth="1.600" stroke="#e8574a" />
            </>
          )}
          <circle r="3" fill="#e8574a" strokeWidth="2" />
        </g>
      </svg>
      <style jsx global>{`
        .hand { transition: transform 0.18s cubic-bezier(0.3, 1.8, 0.5, 1); }
        .leaf { transition: transform 0.55s cubic-bezier(0.4, 0, 0.2, 1); }
        .leaf-left { transform-origin: 42px 430px; }
        .leaf-right { transform-origin: 78px 430px; }
        .tower-door:hover .leaf-left { transform: scaleX(-0.5) skewY(6deg); }
        .tower-door:hover .leaf-right { transform: scaleX(-0.5) skewY(-6deg); }
        .bell { transform-origin: 60px 78px; }
        .clock-tower:hover .bell { animation: ring 1.2s ease-in-out; }
        @keyframes ring { 15% { transform: rotate(16deg); } 40% { transform: rotate(-13deg); } 65% { transform: rotate(8deg); } 85% { transform: rotate(-4deg); } }
        @media (prefers-reduced-motion: reduce) { .hand, .leaf { transition: none; } .clock-tower:hover .bell { animation: none; } }
      `}</style>
    </div>
  );
}
