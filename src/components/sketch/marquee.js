import { useEffect, useState } from 'react';

// The title on the theater's letter board. When it changes, its letters flip away one after another and the new ones flip in.
const quick = 180; // for one letter, in milliseconds
const spread = (text) => Math.min(24, 420 / text.length); // between one letter and the next

export default function Marquee({ title, className }) {
  const [shown, setShown] = useState(title);
  const [changed, setChanged] = useState(false);
  const leaving = title !== shown;
  useEffect(() => {
    if (title === shown) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => { setShown(title); setChanged(true); }, still ? 0 : quick + shown.length * spread(shown) * 0.5);
    return () => clearTimeout(timer);
  }, [title, shown]);
  let count = 0;
  return (
    <p className={className}>
      <span className="sr-only" aria-live="polite">{title}</span>
      <span key={shown} aria-hidden="true" className={leaving ? 'flaps leaving' : changed ? 'flaps arriving' : 'flaps'}>
        {shown.split(' ').map((word, i) => (
          <span key={i}>
            {i > 0 && ' '}
            <span className="word">
              {[...word].map((letter, n) => <span key={n} className="flap" style={{ animationDelay: `${Math.round(count++ * spread(shown) * (leaving ? 0.5 : 1))}ms` }}>{letter}</span>)}
            </span>
          </span>
        ))}
      </span>
      <style jsx global>{`
        .word { display: inline-block; white-space: nowrap; }
        .flap { display: inline-block; }
        .leaving .flap { animation: flap-out ${quick}ms ease-in both; }
        .arriving .flap { animation: flap-in ${quick * 1.6}ms ease-out both; }
        @keyframes flap-out { to { transform: perspective(3em) rotateX(90deg); opacity: 0.4; } }
        @keyframes flap-in { from { transform: perspective(3em) rotateX(-90deg); opacity: 0.4; } 60% { transform: perspective(3em) rotateX(18deg); opacity: 1; } }
        .picture { animation: picture 0.55s ease-out; }
        @keyframes picture { from { opacity: 0; filter: brightness(2.4); } 35% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .leaving .flap, .arriving .flap, .picture { animation: none; } }
      `}</style>
    </p>
  );
}
