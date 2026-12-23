import { useEffect, useRef } from 'react';

// A faint rainbow for St. Patrick's Day. By day it fades in for a little while now and then, with its ends lost behind the mountains.
const between = (low, high) => (low + Math.random() * (high - low)) * 1000;
const bands = ['#ff6b6b', '#ffa94d', '#ffe066', '#7ddb86', '#6cc4f5', '#8f8df0'];
const stays = [20, 28]; // seconds
const waits = [45, 90];

export default function Rainbow() {
  const rainbow = useRef(null);
  useEffect(() => {
    let timer;
    const turn = (out) => {
      rainbow.current.classList.toggle('out', out);
      timer = setTimeout(turn, between(...(out ? stays : waits)), !out);
    };
    timer = setTimeout(turn, between(4, 8), true);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div ref={rainbow} className="rainbow">
      <svg viewBox="0 0 200 100" fill="none" className="block w-full">
        {/* a little wider than their spacing, so that each color runs into the next */}
        {bands.map((color, i) => <circle key={color} cx="100" cy="100" r={96 - i * 2.1} stroke={color} strokeWidth="2.900" strokeOpacity="0.75" />)}
      </svg>
      <style jsx global>{`
        .rainbow { position: absolute; left: -8vw; top: 45vh; width: 116vw; opacity: 0; transition: opacity 5s ease-in-out; filter: blur(1.5px); -webkit-mask-image: linear-gradient(#000 45%, transparent 96%); mask-image: linear-gradient(#000 45%, transparent 96%); }
        .rainbow.out { opacity: 0.42; }
        .night .rainbow { opacity: 0; }
        @media (min-width: 768px) { .rainbow { left: auto; right: -4vw; top: 46vh; width: 112vh; } }
      `}</style>
    </div>
  );
}
