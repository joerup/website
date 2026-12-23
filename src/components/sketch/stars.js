import { useEffect, useRef } from 'react';

// The stars, all painted on one canvas the size of the sky: as separate shapes they were too much for the browser to keep turning.
const random = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
// scattered evenly over a disc: out is 0 at the middle and 1 at the edge
const stars = Array.from({ length: 420 }, (_, i) => ({
  out: Math.sqrt(random(i + 1)),
  angle: random(i + 1001) * 2 * Math.PI,
  size: 0.7 + random(i + 2001) ** 3 * 1.5,
  twinkle: i % 10 === 0,
}));

export default function Stars() {
  const canvas = useRef(null);
  const path = useRef(null);
  useEffect(() => {
    // kept, since the refs are emptied before the effect is cleaned up on the way to another page
    const [el, p] = [canvas.current, path.current];
    const paint = el.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let turn = 0;
    let sky;
    const draw = () => {
      paint.clearRect(0, 0, sky.width, sky.height);
      if (getComputedStyle(el).opacity === '0') return; // by day
      const now = performance.now() / 3500;
      paint.fillStyle = '#fff8dc';
      stars.forEach(({ out, angle, size, twinkle }, i) => {
        const x = sky.x + sky.wide * sky.reach * out * Math.cos(angle + turn);
        const y = sky.y + sky.tall * sky.reach * out * Math.sin(angle + turn);
        if (x < -3 || y < -3 || x > sky.width + 3 || y > sky.height + 3) return;
        paint.globalAlpha = twinkle && !still.matches ? 0.625 + 0.375 * Math.sin((now + i / 7) * Math.PI) : 1;
        paint.beginPath();
        paint.arc(x, y, size, 0, 2 * Math.PI);
        paint.fill();
      });
    };
    const measure = () => {
      const [width, height] = [el.offsetWidth, el.offsetHeight];
      // the disc has to cover the corners of the sky, which on a phone is much taller than it's wide
      sky = { width, height, x: p.offsetLeft + p.offsetWidth / 2, y: p.offsetTop + p.offsetHeight, wide: p.offsetWidth / 2, tall: p.offsetHeight, reach: window.innerWidth < 768 ? 2 : 1.5 };
      const sharp = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(width * sharp);
      el.height = Math.round(height * sharp);
      paint.setTransform(sharp, 0, 0, sharp, 0, 0);
      draw();
    };
    // the time of day calls this, in radians
    el.turn = (to) => { turn = to; draw(); };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    resized.observe(p);
    const twinkling = setInterval(() => { if (!still.matches && !document.hidden) draw(); }, 100);
    return () => { resized.disconnect(); clearInterval(twinkling); };
  }, []);
  return (
    <>
      {/* the path of the sun and moon, which the stars share */}
      <i ref={path} className="orbit" />
      <canvas ref={canvas} className="stars" />
    </>
  );
}
