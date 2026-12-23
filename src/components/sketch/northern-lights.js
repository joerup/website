import { useEffect, useRef } from 'react';
import { darkest, properlyDark } from './day';
import { useSeason } from './seasons';

// Northern lights on Valentine's nights: a few slow curtains, green at the foot and pink at the top.
// Painted very small and stretched over the sky, which keeps them soft and costs almost nothing.
const [wide, tall] = [200, 110];
// each curtain: how far down its foot is, how high it reaches (both shares of the sky), its brightness, and where its waves start
const curtains = [[0.3, 0.26, 0.5, 0], [0.42, 0.34, 0.75, 2.4], [0.36, 0.22, 0.45, 5.1]];
const colors = [[0, '255 120 190', 0], [0.3, '255 120 190', 0.4], [0.62, '120 200 200', 0.5], [0.86, '90 240 165', 0.85], [1, '90 240 165', 0]];

function Lights() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const paint = el.getContext('2d');
    const town = el.closest('.town');
    // one ray of light, stretched to each one's height
    const ray = document.createElement('canvas');
    [ray.width, ray.height] = [1, 64];
    const brush = ray.getContext('2d');
    const fade = brush.createLinearGradient(0, 0, 0, 64);
    colors.forEach(([at, color, alpha]) => fade.addColorStop(at, `rgb(${color} / ${alpha})`));
    brush.fillStyle = fade;
    brush.fillRect(0, 0, 1, 64);
    paint.globalCompositeOperation = 'lighter';
    const draw = (t) => {
      paint.clearRect(0, 0, wide, tall);
      curtains.forEach(([foot, reach, bright, from]) => {
        for (let x = 0; x < wide; x += 1) {
          const along = x / wide;
          const y = foot + 0.06 * Math.sin(along * 5 + from + t * 0.11) + 0.025 * Math.sin(along * 13 - from + t * 0.17);
          const high = reach * (0.8 + 0.2 * Math.sin(along * 9 + from * 2 - t * 0.13));
          // it comes and goes along its length, with finer rays in it
          const glow = Math.max(0, 0.5 + 0.5 * Math.sin(along * 4.2 + from * 1.7 + t * 0.09)) * (0.82 + 0.18 * Math.sin(along * 46 + from + t * 0.35));
          paint.globalAlpha = bright * glow;
          paint.drawImage(ray, x, (y - high) * tall, 1, high * tall);
        }
      });
    };
    let frame;
    let last = -1;
    const step = (time) => {
      frame = requestAnimationFrame(step);
      // slow enough that 20 a second is plenty
      if (time - last < 50 || !properlyDark(town)) return;
      last = time;
      draw(time / 1000);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw(0); else frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvas} width={wide} height={tall} className="block w-full h-full" aria-hidden="true" />;
}

// The space for them is always there, since the town moves it with the stars and moon as you scroll (--low: see the sky's styles in day.js)
export default function NorthernLights() {
  const { northernLights } = useSeason();
  return (
    <div className="northern-lights">
      {northernLights && <Lights />}
      <style jsx global>{`
        .northern-lights { position: absolute; left: 0; top: 0; width: 100%; height: var(--start); pointer-events: none; opacity: calc(0.6 * (var(--dark, 0) - ${darkest}) / ${1 - darkest}); mix-blend-mode: screen; }
        @media (min-width: 768px) { .northern-lights { --low: 0; position: fixed; height: 100%; transform: translateY(calc((var(--low) - 1) * 19vh)); will-change: transform; } }
      `}</style>
    </div>
  );
}
