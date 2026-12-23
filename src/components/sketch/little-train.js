import { useRef } from 'react';
import { Cars, Track } from './train';
import whistle from './whistle';

// The town's train, small, at the very bottom of the list on the Glance page, just for fun. It's always parked there.
// Press it and it whistles.
const wide = 520; // the train, in its drawing's own units

export default function LittleTrain({ lettering }) {
  const whistled = useRef(0);
  const press = () => {
    if (Date.now() - whistled.current < 1500) return;
    whistled.current = Date.now();
    whistle();
  };
  return (
    <div className="little-train">
      <svg viewBox={`0 0 ${wide} 156`} className="little-track dims" strokeLinejoin="round" strokeLinecap="round" stroke="#3b2416" strokeWidth="4" aria-hidden="true"><Track from={-890} to={1410} /></svg>
      <button type="button" className="little-engine" aria-label="Steam train" onClick={press}><Cars lettering={lettering} wide={wide} /></button>
      <style jsx global>{`
        .little-train { display: none; }
        @media (min-width: 768px) {
          /* as wide as the panel, whose bottom corners it shares */
          .little-train { display: block; position: absolute; left: max(0px, 50% - 352px); right: max(0px, 50% - 352px); bottom: 34px; height: 128px; overflow: hidden; border-radius: 0 0 28px 28px; pointer-events: none; }
          .little-track, .little-engine { position: absolute; left: 50%; bottom: 14px; width: 230px; margin-left: -115px; overflow: visible; }
          .little-engine { display: block; pointer-events: auto; }
          .little-engine :is(.smoke, .glow) { pointer-events: none; }
        }
      `}</style>
    </div>
  );
}
