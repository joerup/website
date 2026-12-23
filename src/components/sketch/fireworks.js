import { useEffect, useRef } from 'react';
import { useSeason } from './seasons';

// Fireworks over the town, only after dark, for the holidays that have them. Pressing the sky sends one up to that spot.
const between = (low, high) => low + Math.random() * (high - low);

function Show({ colors }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const paint = el.getContext('2d');
    const town = el.closest('.town');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shells = [];
    let next = 0;
    let frame;
    let last;
    let clear = true;
    const measure = () => { el.width = el.offsetWidth; el.height = el.offsetHeight; };
    // `at`: where it bursts, if not just anywhere
    const launch = (now, at = {}) => {
      const { width, height } = el;
      const wide = window.innerWidth >= 768;
      // the part of the sky on screen, which moves up as you scroll. On a phone the open sky is taller than the screen, and the name is at the top of it
      const y = wide ? height * between(0.07, 0.36) - el.getBoundingClientRect().top : height * between(0.07, 0.62);
      const reach = Math.min(width, window.innerHeight) * between(wide ? 0.11 : 0.17, wide ? 0.2 : 0.27);
      const count = Math.round(between(26, 40));
      const color = colors[Math.floor(Math.random() * colors.length)];
      const other = Math.random() < 0.5 ? colors[Math.floor(Math.random() * colors.length)] : color;
      shells.push({
        x: at.x ?? width * between(0.06, 0.94), y: at.y ?? y, start: now, rise: still ? 0 : at.y === undefined ? between(0.7, 1) : 0.45, life: between(1.5, 2.1), drift: between(-0.05, 0.05), color,
        sparks: Array.from({ length: count }, (_, i) => ({ angle: (i / count) * Math.PI * 2 + between(-0.06, 0.06), far: reach * (i % 3 ? between(0.86, 1) : between(0.4, 0.62)), color: i % 3 ? color : other })),
      });
    };
    const draw = (now) => {
      paint.clearRect(0, 0, el.width, el.height);
      paint.lineCap = 'round';
      shells.forEach(({ x, y, start, rise, life, drift, color, sparks }) => {
        const t = now - start;
        if (t < rise) {
          const at = (part) => { const p = 1 - (1 - part) ** 2; return [x + (p - 1) * drift * el.width, y + (1 - p) * window.innerHeight * 0.55]; };
          paint.globalAlpha = 0.9;
          paint.strokeStyle = color;
          paint.lineWidth = 2.5;
          paint.beginPath();
          paint.moveTo(...at(Math.max(0, t / rise - 0.09)));
          paint.lineTo(...at(t / rise));
          paint.stroke();
          return;
        }
        const age = (t - rise) / life;
        const spot = (far, angle, a) => { const out = 1 - (1 - Math.max(0, a)) ** 3; return [x + Math.cos(angle) * far * out, y + Math.sin(angle) * far * out + far * 0.28 * a * a]; };
        paint.globalAlpha = Math.min(1, (1 - age) * 1.8);
        paint.lineWidth = 3.2 * (1 - age * 0.5);
        sparks.forEach((spark) => {
          paint.strokeStyle = spark.color;
          paint.beginPath();
          paint.moveTo(...spot(spark.far, spark.angle, age - 0.09));
          paint.lineTo(...spot(spark.far, spark.angle, age));
          paint.stroke();
        });
        // the flash as it bursts
        if (age < 0.12) { paint.globalAlpha = 0.7 * (1 - age / 0.12); paint.fillStyle = '#fff8dc'; paint.beginPath(); paint.arc(x, y, 14 + age * 160, 0, Math.PI * 2); paint.fill(); }
      });
      clear = !shells.length;
    };
    const step = (time) => {
      frame = requestAnimationFrame(step);
      const now = time / 1000;
      const night = town.classList.contains('night');
      // after a while in another tab, don't let them all off at once
      if (last && now - last > 1) next = now + 0.5;
      last = now;
      if (night && now > next) {
        launch(now);
        if (Math.random() < 0.15) launch(now + between(0.3, 0.6)); // now and then, a pair
        next = now + between(3.5, 7);
      }
      shells = night ? shells.filter((shell) => now - shell.start < shell.rise + shell.life) : [];
      if (shells.length || !clear) draw(now);
    };
    const press = (e) => {
      if (still || !town.classList.contains('night') || shells.length > 11 || e.target.closest('a, button, dialog, iframe, .thing')) return;
      const box = el.getBoundingClientRect();
      const grass = town.querySelector('.grass').getBoundingClientRect().top;
      const [x, y] = [e.clientX - box.left, e.clientY - box.top];
      if (y > box.height || e.clientY > grass) return;
      const now = performance.now() / 1000;
      launch(now, { x, y });
      next = Math.max(next, now + 3); // the others wait their turn
    };
    town.addEventListener('click', press);
    measure();
    // without motion, a few hang in the sky
    const pose = () => { shells = []; if (town.classList.contains('night')) [0.12, 0.34, 0.68, 0.88].forEach((part) => launch(-0.75, { x: el.width * part })); draw(0); };
    let timer;
    if (still) { pose(); timer = setInterval(pose, 30000); } else frame = requestAnimationFrame(step);
    const resized = new ResizeObserver(() => { measure(); if (still) pose(); });
    resized.observe(el);
    return () => { town.removeEventListener('click', press); cancelAnimationFrame(frame); clearInterval(timer); resized.disconnect(); };
  }, [colors]);
  return <canvas ref={canvas} className="fireworks block w-full h-full" aria-hidden="true" />;
}

// The space for them is always there, since the town moves it with the stars and moon as you scroll, like the northern lights
export default function Fireworks() {
  const { fireworks } = useSeason();
  return (
    <div className="fireworks-sky">
      {fireworks && <Show colors={fireworks} />}
      <style jsx global>{`
        .fireworks-sky { position: absolute; left: 0; top: 0; width: 100%; height: calc(var(--start) + 10vw); pointer-events: none; }
        @media (min-width: 768px) { .fireworks-sky { --low: 0; position: fixed; height: 100%; transform: translateY(calc((var(--low) - 1) * 19vh)); will-change: transform; } }
      `}</style>
    </div>
  );
}
