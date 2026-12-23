import { useId } from 'react';
import SoftLight from './glow';
import { useSeason } from './seasons';

// Pumpkins in front of the buildings in the fall: most of them carved and lit for Halloween, then all plain, and fewer, for Thanksgiving.
// Laid over a building's own drawing, with the same viewBox. at: [x, y, size, 'plain' if it's never carved] of each, the ones that stay for Thanksgiving first.
const ink = '#3b2416';
export const smile = 'M-15 -23 L-8 -33 L-3 -23Z M15 -23 L8 -33 L3 -23Z M-20 -16 L-12 -13 L-8 -16 L-3 -12 L3 -12 L8 -16 L12 -13 L20 -16 C15 -2 -15 -2 -20 -16Z';
export const Pumpkin = ({ carved }) => (
  <>
    <path d="M-3 -38 C-4 -46 -1 -51 7 -52 L9 -46 C5 -45 4 -42 5 -38Z" fill="#6f9a4a" strokeWidth="3.500" />
    <path d="M0 -40 C-22 -45 -35 -34 -33 -19 C-32 -4 -18 1 0 -1 C18 1 32 -4 33 -19 C35 -34 22 -45 0 -40Z" fill="#f08a35" />
    <path d="M-12 -40 C-23 -30 -23 -10 -12 -1 M12 -40 C23 -30 23 -10 12 -1" fill="none" stroke="#c9641f" strokeWidth="3" />
    {carved && <path d={smile} fill={ink} stroke="none" />}
  </>
);

export default function Pumpkins({ box, at, keep = 1 }) {
  const id = useId();
  const { pumpkins } = useSeason();
  if (!pumpkins) return null;
  const carved = pumpkins === 'carved';
  const each = (draw) => at.slice(0, carved ? undefined : keep).map(([x, y, size, plain]) => <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>{draw(carved && !plain)}</g>);
  const layer = (className, children) => <svg viewBox={box} className={`absolute inset-0 w-full overflow-visible pointer-events-none ${className}`} stroke={ink} strokeWidth="4.500" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>;
  return (
    <>
      {layer('dims', each((face) => (
        <>
          <ellipse className="shadow-day" cx="4" cy="-1" rx="36" ry="5" fill="var(--shadow)" opacity="0.3" stroke="none" />
          <Pumpkin carved={face} />
        </>
      )))}
      {carved && layer('glow', (
        <>
          <SoftLight id={id} strength={0.6} color="#ffb84a" />
          <g stroke="none">{each((face) => face && <><circle cy="-18" r="58" fill={`url(#${id})`} /><path d={smile} fill="#ffe07a" /></>)}</g>
        </>
      ))}
    </>
  );
}
