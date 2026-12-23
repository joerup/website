import { useEffect, useRef } from 'react';
import { useSeason } from './seasons';

// Halloween at the theater: old cobwebs, and a sign whose letters go out for a moment.

const between = (low, high) => low + Math.random() * (high - low);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// A web across a corner: where the corner is, then the far end of each thread from it
const webs = [
  [[200, 22], [[200, -13], [180, -6], [163, 6], [154, 22]]],
  [[340, 22], [[340, -5], [356, 0], [370, 9], [377, 22]]],
  [[402, 50], [[402, 32], [416, 32], [429, 39], [435, 50]]],
  [[138, 62], [[138, 104], [118, 99], [100, 85], [88, 62]]],
  [[402, 62], [[402, 88], [417, 85], [430, 76], [438, 62]]],
];
const weave = ([[x, y], threads]) => {
  const at = ([a, b], out) => `${(x + (a - x) * out).toFixed(1)} ${(y + (b - y) * out).toFixed(1)}`;
  const rings = [0.38, 0.65, 0.9].map((out) => threads.slice(1).map((end, i) => {
    const last = threads[i];
    // each piece sags in toward the corner
    return `${i ? '' : `M${at(last, out)}`} Q${at([(end[0] + last[0]) / 2, (end[1] + last[1]) / 2], out * 0.86)} ${at(end, out)}`;
  }).join('')).join('');
  return threads.map((end) => `M${x} ${y} L${at(end, 1)}`).join('') + rings;
};
const spun = webs.map(weave).join('');

export function TheaterWebs({ ink }) {
  return (
    <g fill="none">
      <path d={spun} stroke={ink} strokeWidth="3.600" opacity="0.45" />
      <path d={spun} stroke="#fff" strokeWidth="1.600" />
      <g className="spider">
        <path d="M452 62 V92" stroke="#fff" strokeWidth="1.500" />
        <path d="M452 96 l-9 -5 M452 97 l-10 1 M452 99 l-9 6 M452 96 l9 -5 M452 97 l10 1 M452 99 l9 6" stroke={ink} strokeWidth="2" /><circle cx="452" cy="97" r="5" fill={ink} />
      </g>
    </g>
  );
}

// How a letter goes: off, on, off..., each for so many seconds. Never more than a few blinks a second.
const flickers = [[0.12, 0.3, 0.12, 0.35, 1.4], [0.15, 0.4, 0.9], [0.12, 0.3, 2.2, 0.3, 0.15], [0.7]];

// After dark, now and then, one letter of the sign loses its light
export default function Flickering() {
  const { haunted } = useSeason();
  const here = useRef(null);
  useEffect(() => {
    if (!haunted || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const town = here.current.closest('.town');
    let timer;
    let out = [];
    const set = (off) => out.forEach((part) => part.classList.toggle('out', off));
    const run = (steps, i = 0) => {
      set(i < steps.length && i % 2 === 0);
      timer = i < steps.length ? setTimeout(run, steps[i] * 1000, steps, i + 1) : setTimeout(start, between(6000, 15000));
    };
    const start = () => {
      if (!town.classList.contains('night')) { timer = setTimeout(start, 3000); return; }
      const letter = Math.floor(Math.random() * 7);
      out = [...town.querySelectorAll('.neon-glow, .neon-tube, .neon-core')].map((part) => part.children[letter]);
      run(pick(flickers));
    };
    timer = setTimeout(start, between(4000, 8000));
    return () => { clearTimeout(timer); set(false); };
  }, [haunted]);
  return (
    <>
      <span ref={here} hidden />
      <style jsx global>{`
        .neon-glow .out, .neon-core .out { opacity: 0; }
        .night .neon-tube .out { stroke: #8d8378; transition: none; }
      `}</style>
    </>
  );
}
