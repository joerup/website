import roles from '../../../data/roles.json';
import { led } from './fonts';

// Where I've worked, on the station's departure board, the latest first: up close in a pop-up, or on a phone built into the page above
// the notice board. The one at the station (platform.js) only pretends to say it.
const ink = '#3b2416';
const boards = Array.from({ length: 32 }, (_, i) => `M${i * 20} 44 h20 v13 l-10 10 l-10 -10Z`).join(' ');

export default function Timetable({ lettering }) {
  return (
    <div className="timetable">
      <header>
        <svg viewBox="0 0 640 72" strokeLinejoin="round" stroke={ink} strokeWidth="4" aria-hidden="true">
          <path d="M34 2 H606 L640 44 H0Z" fill="#5b6488" />
          <path d="M148 4 L128 42 M492 4 L512 42" stroke="#434a69" strokeWidth="3" />
          <path d={boards} fill="#fff4da" strokeWidth="3" />
        </svg>
        <h2 className="lettered" style={lettering}>EXPERIENCE</h2>
      </header>
      <ol className={`departures ${led.className}`}>
        {roles.map(({ id, company, position, note, startDate, endDate, icon }, i) => {
          const now = endDate === 'Present';
          return (
            <li key={id} style={{ '--row': i }}>
              <img src={`/images/experience/${icon}`} alt="" />
              <div>
                <h3>{company}</h3>
                <p className="role">{position}</p>
              </div>
              <p className="when">{startDate} – {now ? 'Now' : endDate}<span className={now ? 'status on-time' : 'status'} aria-hidden="true">{now ? 'On time' : 'Departed'}</span></p>
              <p className="what">{note}</p>
            </li>
          );
        })}
      </ol>
      <style jsx global>{`
        .timetable { display: flex; flex-direction: column; max-height: var(--room); }
        .timetable header { position: relative; z-index: 1; flex: none; margin: 22px 0 -26px; }
        .timetable header svg { display: block; width: 100%; overflow: visible; }
        /* the sign standing on the roof */
        .timetable h2 { position: absolute; left: 50%; top: -26px; transform: translateX(-50%); padding: 6px 24px 7px; border: 4px solid var(--ink); border-radius: 4px; background: #a4683a; font-size: 26px; letter-spacing: 0.07em; }
        .departures { position: relative; min-height: 0; margin: 0 22px; padding: 46px 12px 12px; overflow: auto; overscroll-behavior: contain; border: 4px solid var(--ink); border-radius: 0 0 10px 10px; outline: 7px solid #4a4458; outline-offset: -11px; background: #1d1529; color: #ffb04f; line-height: 1.05; }
        .departures li { display: grid; grid-template-columns: 46px 1fr auto; column-gap: 18px; align-items: start; padding: 15px 16px 14px; text-shadow: 0 0 9px rgba(255, 154, 60, 0.42); }
        .departures li + li { border-top: 2px solid #372b49; }
        .departures img { width: 46px; height: 46px; border-radius: 10px; }
        .departures h3, .departures .role, .departures .when { font-weight: 400; text-transform: uppercase; }
        .departures h3 { font-size: 29px; line-height: 0.9; }
        .departures .role { margin-top: 3px; font-size: 22px; color: #ffe2b8; }
        .departures .when { font-size: 22px; text-align: right; }
        .departures .status { display: block; margin-top: 5px; color: #b98550; }
        .departures .on-time { color: #8ee68a; text-shadow: 0 0 9px rgba(100, 230, 110, 0.4); }
        .departures .what { grid-column: 2 / -1; margin-top: 7px; font-size: 20px; color: #d99a55; text-wrap: pretty; }
        /* its rows come on one after another */
        @media (prefers-reduced-motion: no-preference) {
          .popup .departures li { animation: row-on 0.42s steps(3) calc(0.16s + var(--row) * 0.13s) backwards; }
          @keyframes row-on { from { opacity: 0; } }
        }
        @media (max-width: 767px) {
          .timetable h2 { top: -24px; padding: 5px 16px 6px; font-size: 21px; }
          .departures { margin: 0 8px; padding: 34px 10px 10px; }
          .departures li { grid-template-columns: 44px 1fr; column-gap: 14px; padding: 14px 8px; }
          .departures img { width: 44px; height: 44px; }
          .departures h3 { font-size: 27px; }
          .departures .when, .departures .what { grid-column: 2; margin-top: 6px; font-size: 20px; text-align: left; }
          .departures .status { display: inline; margin-left: 12px; }
          /* built into the page, from one side of it to the other */
          .timetable-ground { --ink: ${ink}; position: relative; z-index: 1; color: var(--ink); user-select: text; }
          .timetable-ground .timetable { max-height: none; }
          .timetable-ground header { margin: 0 0 -10px; overflow-x: clip; filter: var(--dim-less, none); } /* the board itself is lit */
          .timetable-ground header svg { width: calc(100% + 40px); margin-left: -20px; }
          .timetable-ground h2 { top: -30px; }
          .timetable-ground .departures { overflow: visible; margin: 0; padding: 26px 12px 22px; border: 0; border-radius: 0; outline: 0; }
        }
      `}</style>
    </div>
  );
}

export const TimetableGround = ({ lettering }) => (
  <section className="timetable-ground font-literata md:hidden" aria-label="Experience"><Timetable lettering={lettering} /></section>
);
