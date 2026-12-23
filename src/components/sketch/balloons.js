import { useEffect, useRef, useState } from 'react';
import { links } from '../links';
import SoftLight from './glow';

// One hot air balloon for each contact link, on either side of the name.
// x, top: where it ends up once the town is in view (percent of the screen's width and height), rise: how far below
// that it starts, size: compared to the others. colors: the service's own, from the outside in, then its icon's. mx, my: on a phone, percent of the width, and how far down from the top of the cluster, as a share of its --spread (town.js).
const flights = {
  Email: { x: 19, top: 10.5, rise: 53, size: 1.1, mx: 9, my: 0.62, colors: ['#ea4335', '#fbbc04', '#ea4335', '#ea4335'] },
  GitHub: { x: 11.5, top: 16, rise: 35.5, size: 0.9, mx: 25.5, my: 0, colors: ['#1f2328', '#8250df', '#1f2328', '#1f2328'] },
  LinkedIn: { x: 4.5, top: 11, rise: 49, size: 1, mx: 42, my: 0.8, colors: ['#0a66c2', '#ffffff', '#0a66c2', '#0a66c2'] },
  YouTube: { x: 82, top: 8.5, rise: 54.5, size: 1.1, mx: 58.5, my: 0.1, colors: ['#ff0000', '#ffffff', '#ff0000', '#ff0000'] },
  X: { x: 89.5, top: 16, rise: 35.5, size: 0.9, mx: 74.5, my: 1, colors: ['#0f0f10', '#c3c9d1', '#0f0f10', '#0f0f10'] },
  Instagram: { x: 95.5, top: 8.5, rise: 56, size: 1, mx: 91, my: 0.3, colors: ['#f0287f', '#ffb347', '#f0287f', 'url(#instagram)'] },
};
const ink = '#352a45';

const envelope = 'M50 4 C80 4 96 25 96 48 C96 73 71 86 63 104 H37 C29 86 4 73 4 48 C4 25 20 4 50 4Z';
const Balloon = ({ name, icon, colors: [outer, stripe, center, mark] }) => (
  <svg viewBox="0 0 100 146" className="block w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {mark.startsWith('url') && (<linearGradient id="instagram" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0.05" stopColor="#ff9f3e" />
      <stop offset="0.4" stopColor="#f0287f" />
      <stop offset="1" stopColor="#d0249a" />
    </linearGradient>)}
    <SoftLight id={`halo-${name}`} strength={0.4} color="#ffc266" />
    <g className="glow"><ellipse className="flicker" cx="50" cy="66" rx="92" ry="98" fill={`url(#halo-${name})`} /></g>
    <g stroke={ink} strokeWidth="4">
      <path d="M39 104 L42 124 M61 104 L58 124" fill="none" strokeWidth="2.500" />
      <path className="flame" d="M50 121 C43 115 48 111 50 106 C52 111 57 115 50 121Z" fill="#ffb52e" stroke="none" />
      <path d={envelope} fill={outer} />
      <path d="M50 4 C27 16 20 34 20 50 C20 74 36 88 43 104 H57 C64 88 80 74 80 50 C80 34 73 16 50 4Z" fill={stripe} strokeWidth="2.500" />
      <path d="M50 4 C42 18 38 34 38 50 C38 74 46 90 48 104 H52 C54 90 62 74 62 50 C62 34 58 18 50 4Z" fill={center} strokeWidth="2.500" />
      {/* at night the fire shines through the cloth, brightest just above it */}
      <radialGradient id={`fire-${name}`} gradientUnits="userSpaceOnUse" cx="50" cy="106" r="104">
        <stop offset="0" stopColor="#fff3bd" stopOpacity="0.9" />
        <stop offset="0.3" stopColor="#ffcb62" stopOpacity="0.6" />
        <stop offset="0.65" stopColor="#ffa845" stopOpacity="0.25" />
        <stop offset="1" stopColor="#ff9d3c" stopOpacity="0" />
      </radialGradient>
      <g className="glow" stroke="none"><path className="flicker" d={envelope} fill={`url(#fire-${name})`} /></g>
      <circle cx="50" cy="50" r="25" fill="#ffffff" strokeWidth="3.500" />
      <path d="M38 123 H62 L59 142 H41Z" fill="#b9793f" />
      <path d="M41 132 H59" stroke="#7d4c22" strokeWidth="2.500" />
      <path d="M36 123 H64" strokeWidth="5" />
    </g>
    <path d={icon} fill={mark} transform="translate(35.600 35.600) scale(1.2)" />
  </svg>
);

// The email balloon copies the address instead of opening a mail app. It's still a link, for opening it in the usual other ways, and for when copying isn't possible.
const useCopied = () => {
  const [copied, setCopied] = useState(0);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !navigator.clipboard) return;
    e.preventDefault();
    const { href } = e.currentTarget;
    navigator.clipboard.writeText(href.replace('mailto:', '')).then(() => {
      setCopied((n) => n + 1);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(0), 2000);
    }, () => { window.location.href = href; });
  };
  return [copied, copy];
};

export default function Balloons() {
  const [copied, copy] = useCopied();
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
            aria-label={name === 'Email' ? 'Copy my email address' : name}
            onClick={name === 'Email' ? copy : undefined}
            data-rise={rise}
            className="balloon"
            style={{ '--x': `${x}%`, '--top': `${top}vh`, '--rise': `${rise}vh`, '--size': size, '--mx': `${mx}%`, '--my': my, '--bob': `${5 + ((i * 3) % 4) * 0.7}s`, '--late': `${-i * 1.7}s` }}
          >
            <span className="launch"><span className="bob"><span className="lift"><Balloon name={name} icon={icon} colors={colors} /></span></span></span>
            {name === 'Email' && copied > 0 && <span key={copied} className="copied font-literata" aria-hidden="true">Email copied!</span>}
          </a>
        );
      })}
      <span role="status" className="sr-only">{copied > 0 && 'Email copied'}</span>
      <style jsx global>{`
        .copied { position: absolute; bottom: calc(100% + 10px); left: 0; padding: 3px 12px; border: 2px solid ${ink}; border-radius: 16px; background: #fff8e3; color: ${ink}; font-size: 14px; font-weight: 600; line-height: 22px; white-space: nowrap; pointer-events: none; animation: copied 2s both; }
        .balloon:has(.copied) { z-index: 1; }
        @keyframes copied { 0% { opacity: 0; translate: 0 6px; } 10%, 85% { opacity: 1; translate: 0 0; } 100% { opacity: 0; } }
        @media (min-width: 768px) { .copied { left: 50%; transform: translateX(-50%); } }
        .balloon { position: absolute; left: var(--mx); --wide: min(57px, 15.2vw); top: calc(var(--cluster) + var(--my) * var(--spread)); width: calc(var(--wide) * var(--size)); margin-left: calc(var(--wide) * var(--size) / -2); will-change: transform; }
        .launch, .bob, .lift { display: block; }
        .bob { transform-origin: 50% 40%; animation: bob var(--bob) ease-in-out var(--late) infinite alternate; }
        @keyframes bob { from { transform: translateY(-4%) rotate(-1.5deg); } to { transform: translateY(4%) rotate(1.5deg); } }
        /* a burst of flame, and up it goes */
        .lift { transition: transform 0.6s ease-out; }
        .balloon:hover .lift, .balloon:focus-visible .lift { transform: translateY(-7%); }
        .balloon svg { filter: var(--dim-less, none); }
        .flicker { animation: flicker 1.9s ease-in-out var(--late) infinite alternate; }
        @keyframes flicker { 0% { opacity: 0.82; } 35% { opacity: 0.95; } 55% { opacity: 0.86; } 100% { opacity: 1; } }
        .flame { opacity: 0; transition: opacity 0.2s; }
        .balloon:hover .flame, .balloon:focus-visible .flame { opacity: 1; }
        @media (min-width: 768px) {
          .balloon { position: fixed; left: var(--x); top: var(--top); width: calc(7.4vmin * var(--size)); margin-left: calc(-3.7vmin * var(--size)); }
        }
        @media (min-width: 768px) and (prefers-reduced-motion: no-preference) { .balloon { transform: translateY(var(--rise)); } }
        /* (the same amounts are in town.js) */
        @media (min-width: 768px) and (max-aspect-ratio: 5/4) { .balloon { top: calc(var(--top) - 5vh); } }
        @media (min-width: 768px) and (max-aspect-ratio: 5/4) and (prefers-reduced-motion: no-preference) { .balloon { transform: translateY(calc(var(--rise) + 13vh)); } }
        /* when the page opens they all rise together from behind the town, coming into view as the line under the name fades in */
        @media (prefers-reduced-motion: no-preference) { .launch { animation: launch 5s cubic-bezier(0.3, 0.45, 0.4, 1) backwards; } }
        @keyframes launch { from { transform: translateY(62vh); } }
        @media (prefers-reduced-motion: reduce) { .bob, .flicker { animation: none; } .lift { transition: none; } }
      `}</style>
    </nav>
  );
}
