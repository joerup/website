import { useRef, useState } from 'react';
import Links from '../links';
import Switcher from './switcher';
import { Calculator, Calendar, CookieTin, SolarSystem } from './objects';
import Tv from './tv';

const hand = { fontFamily: "'Bradley Hand', 'Segoe Print', cursive" };
const outside = { target: '_blank', rel: 'noopener noreferrer' };

// x, y, w: percent of the desk on a computer. mx, my, mw: x and width in percent, y in px, on a phone.
function Thing({ x, y, w, mx, my, mw, r = 0, z, lift, children }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const moved = useRef(false);

  const onPointerDown = (e) => {
    moved.current = false;
    if (e.button !== 0 || window.innerWidth < 768) return;
    const start = { x: e.clientX - pos.x, y: e.clientY - pos.y, cx: e.clientX, cy: e.clientY };
    lift();
    const move = (ev) => {
      if (Math.hypot(ev.clientX - start.cx, ev.clientY - start.cy) > 5) moved.current = true;
      if (moved.current) setPos({ x: ev.clientX - start.x, y: ev.clientY - start.y });
    };
    document.body.classList.add('dragging');
    const stop = () => {
      document.body.classList.remove('dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  return (
    <div
      className="thing"
      style={{
        '--x': `${x}%`, '--y': `${y}%`, '--w': `${w}%`, '--mx': `${mx}%`, '--my': `${my}px`, '--mw': `${mw}%`,
        zIndex: z,
        transform: `translate(${pos.x}px, ${pos.y}px) rotate(${r}deg)`,
      }}
      onPointerDown={onPointerDown}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (moved.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {children}
    </div>
  );
}

const Print = ({ src, alt, caption }) => (
  <div className="bg-white p-[5%] pb-[3%] shadow-[0_1px_3px_rgba(50,38,25,0.3),0_8px_22px_rgba(50,38,25,0.22)]">
    <img src={`/images/home/${src}.jpg`} alt={alt} className="w-full" />
    <div className="pt-1 text-center text-sm md:text-base text-neutral-800" style={hand}>{caption}</div>
  </div>
);

const Paper = ({ id, title, note, image }) => (
  <a href={`/research/${id}`} className="relative block bg-white text-black shadow-[0_1px_3px_rgba(50,38,25,0.3),0_8px_22px_rgba(50,38,25,0.22)] px-[9%] pt-[11%] pb-[8%] aspect-[17/22] overflow-hidden">
    <span className="absolute left-[6%] top-[4%] w-[9%] h-[3px] bg-neutral-400 -rotate-[35deg]" />
    <span className="block text-center font-bold leading-tight text-[0.7rem] md:text-[0.8rem]">{title}</span>
    <span className="block text-center mt-1 text-[0.55rem] md:text-[0.62rem] italic">{note}</span>
    <img src={`/images/home/research-${id}.jpg`} alt="" className="w-full mt-2" />
    <span className="block mt-3 h-24" style={{ background: 'repeating-linear-gradient(#cfcfcf 0 2px, transparent 2px 7px)' }} />
  </a>
);

export default function Desk({ videos }) {
  const [order, setOrder] = useState([]);
  const props = (id, base) => ({
    z: order.includes(id) ? 100 + order.indexOf(id) : base,
    lift: () => setOrder((o) => [...o.filter((i) => i !== id), id]),
  });

  return (
    <main className="desk font-literata">
      <Switcher current="desk" />

      <Thing {...props('hero', 6)} x={35.5} y={12} w={29} mx={5} my={24} mw={88} r={-3}>
        <Print src="hero" alt="Joe standing between two columns with his arms outstretched" caption={<h1 className="text-xl md:text-[1.7vw] leading-tight pb-1">hi, I'm Joe Rupertus</h1>} />
      </Thing>

      <Thing {...props('tv', 4)} x={3.6} y={17} w={26} mx={5} my={325} mw={90} r={-4}><Tv videos={videos} /></Thing>

      <Thing {...props('p3', 3)} x={75.2} y={4} w={17} mx={32} my={685} mw={56} r={8}>
        <Paper id="roomofthoughts" title="Room of Thoughts: Exploring the Role of AI Assistants in 3D Space" note="Junior Independent Work, 2025" />
      </Thing>
      <Thing {...props('p2', 4)} x={73.6} y={14.5} w={17} mx={12} my={780} mw={56} r={-7}>
        <Paper id="digitaltwins" title="Redefining Research Crowdsourcing with LLM-Powered Digital Twins" note="CHI 2025, Yokohama" />
      </Thing>
      <Thing {...props('p1', 5)} x={76} y={25.5} w={17} mx={28} my={877} mw={56} r={3}>
        <Paper id="abitofclarification" title="A Bit of Clarification" note="Senior Thesis, 2026" />
      </Thing>

      <Thing {...props('omega', 5)} x={32.6} y={69.5} w={9} mx={9} my={1185} mw={43} r={-13}><Calculator /></Thing>
      <Thing {...props('planetaria', 4)} x={39.2} y={61.5} w={13.5} mx={53} my={1180} mw={42} r={0}><SolarSystem /></Thing>
      <Thing {...props('bits', 6)} x={49.8} y={76} w={12.5} mx={13} my={1435} mw={46} r={3}><CookieTin /></Thing>
      <Thing {...props('count', 3)} x={61} y={66.5} w={8} mx={60} my={1350} mw={32} r={11}><Calendar /></Thing>
      <Thing {...props('card', 4)} x={77} y={78.5} w={15} mx={14} my={1635} mw={70} r={-3}>
        <div className="bg-[#fffdf6] text-neutral-900 shadow-[0_1px_3px_rgba(50,38,25,0.3),0_8px_22px_rgba(50,38,25,0.22)] px-5 py-4 text-sm leading-7">
          <p className="font-bold">Write to me</p>
          <Links className="mt-2 pb-1" gap="gap-x-[0.7rem]" />
        </div>
      </Thing>

      <style jsx global>{`
        .desk { position: relative; overflow: hidden; height: 1870px; background: #f3efe6; user-select: none; }
        .thing { position: absolute; left: var(--mx); top: var(--my); width: var(--mw); }
        .thing:focus-within { z-index: 900 !important; }
        @media (hover: hover) {
          .thing:hover { z-index: 901 !important; }
        }
        .dragging iframe { pointer-events: none; }
        @media (min-width: 768px) {
          .desk { height: max(100vh, 62vw); }
          .thing { left: var(--x); top: var(--y); width: var(--w); cursor: grab; touch-action: none; }
          .thing:active { cursor: grabbing; }
        }
      `}</style>
    </main>
  );
}
