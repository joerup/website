import { useEffect, useRef } from 'react';
import SoftLight from './glow';

const ink = '#352a45';
const isPress = ({ key }) => key === ' ' || key === 'Enter';

// The clock's hands, and the time of day everywhere else, are set by useDay.
// Clicking the clock's face goes back to the true time; holding it down runs time forward until it's let go.
export default function Clock({ onReset, onRun, onStop }) {
  const waiting = useRef(null);
  const held = useRef(false);
  const press = () => {
    held.current = false;
    clearTimeout(waiting.current);
    waiting.current = setTimeout(() => { waiting.current = null; held.current = true; onRun(); }, 250);
  };
  // says whether it had been held for long enough to run
  const release = () => {
    clearTimeout(waiting.current);
    if (!waiting.current && held.current) onStop();
    waiting.current = null;
    return held.current;
  };
  useEffect(() => () => clearTimeout(waiting.current), []);
  return (
    <div className="thing clock">
      <svg viewBox="-33 -33 66 66" className="block w-full overflow-visible" stroke={ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <SoftLight id="clock-glow" strength={0.4} />
        <circle className="glow" r="84" fill="url(#clock-glow)" stroke="none" />
        <circle r="33" fill="#ffd25e" />
        <circle r="27.500" fill="#fffaea" strokeWidth="4" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M0 -22 V${i % 3 ? -21 : -19}`} transform={`rotate(${i * 30})`} strokeWidth={i % 3 ? 2.4 : 3.6} />
        ))}
        {/* unknown until the page is open in a browser, so the hands appear then */}
        <path className="hand" d="M0 0 V-11.500" strokeWidth="5" />
        <path className="hand" d="M0 0 V-18.500" strokeWidth="3.600" />
        <path className="hand" d="M0 5 V-19" strokeWidth="1.600" stroke="#e8574a" />
        <circle r="3" fill="#e8574a" strokeWidth="2" />
      </svg>
      <button
        className="clock-face"
        aria-label="Clock: press for the current time, hold to move time forward"
        onPointerDown={(e) => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); press(); } }}
        onPointerUp={release}
        onLostPointerCapture={release}
        onKeyDown={(e) => { if (isPress(e)) { e.preventDefault(); if (!e.repeat) press(); } }}
        onKeyUp={(e) => { if (isPress(e)) { e.preventDefault(); if (!release()) onReset(); held.current = false; } }}
        onBlur={release}
        onClick={(e) => {
          if (!held.current) onReset();
          held.current = false;
          // after a mouse or a finger, or the next key pressed would put the browser's focus ring around it
          if (e.detail) e.currentTarget.blur();
        }}
        onContextMenu={(e) => e.preventDefault()}
      />
      <span className="clock-says sr-only" aria-live="polite" />
      <style jsx global>{`
        .hand { visibility: hidden; transition: transform 0.18s cubic-bezier(0.3, 1.8, 0.5, 1); }
        .told .hand { visibility: visible; }
        .flying .hand { transition: none; }
        .clock-face { position: absolute; transform: translate(-50%, -50%); border-radius: 50%; touch-action: none; -webkit-touch-callout: none; }
        .clock-face { left: 50%; top: 50%; width: 112%; aspect-ratio: 1; }
        .glow { opacity: 0; transition: opacity 0.6s; }
        .night .glow { opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .hand { transition: none; } }
      `}</style>
    </div>
  );
}
