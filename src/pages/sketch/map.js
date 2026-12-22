import { useState } from 'react';
import map from '../../../data/map.json';
import videos from '../../../data/videos.json';
import Switcher from '../../components/sketch/switcher';

const v = (id) => {
  const video = videos.find((item) => item.id === id);
  return { title: video.title, note: 'Video', href: `https://www.youtube.com/watch?v=${id}`, image: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` };
};
const paper = (id, title, note) => ({ title, note, href: `/research/${id}`, image: `/images/home/research-${id}.jpg` });
const app = (id, title) => ({ title, note: 'App', href: `/${id}`, image: `/images/home/icon-${id}.png`, icon: true });

const places = [
  { id: 'sf', name: 'San Francisco', lat: 37.7749, lon: -122.4194, text: 'Where I live now.', photo: 'landsend', items: [v('teQPTGMDqvM'), v('zNav4HxEVGo')] },
  { id: 'marin', name: 'Marin', lat: 37.95, lon: -122.55, text: 'A camping trip.', items: [v('_WqT_fADuQI')] },
  { id: 'yosemite', name: 'Yosemite', lat: 37.8651, lon: -119.5383, text: 'A weekend in the fall.', items: [v('FQ9rbOURz1w')] },
  { id: 'home', name: 'Home, 2020', text: 'I was 16 and bored during COVID, so I learned to make iOS apps from YouTube tutorials. I shipped four.', items: [app('omega', 'Omega Calculator'), app('planetaria', 'Planetaria'), app('bitsandbobs', 'Bits & Bobs'), app('countdown', 'Countdown Creator')] },
  { id: 'princeton', name: 'Princeton', lat: 40.3573, lon: -74.6672, text: 'College, class of 2026.', photo: 'nassau', items: [paper('abitofclarification', 'A Bit of Clarification', 'Senior Thesis, 2026'), paper('roomofthoughts', 'Room of Thoughts', 'Junior Independent Work, 2025')] },
  { id: 'nyc', name: 'New York', lat: 40.7585, lon: -73.976, text: 'Up on a roof, next to the cathedral.', photo: 'nyccathedral', items: [] },
  { id: 'switzerland', name: 'Switzerland', lat: 46.8, lon: 8.23, text: 'Backpacking, solo, in four parts.', items: [v('Pkc2SIkiebI'), v('bSCiYX2f0E8'), v('El2u7UuR0ps'), v('LbfOYVZKsp4')] },
  { id: 'yokohama', name: 'Japan', lat: 35.4437, lon: 139.638, text: 'CHI 2025, in Yokohama.', photo: 'japan', items: [v('PsQENB-JGc0'), v('IbjG5mVW_Eo'), v('uqeneyDtsBk'), paper('digitaltwins', 'Redefining Research Crowdsourcing with LLM-Powered Digital Twins', 'CHI 2025 Late Breaking Work')] },
];

// One map view (the world, or a close-up) with pins at their real coordinates
function MapView({ view, pins, boxes = [], selected, onSelect, className = '' }) {
  const { west, east, south, north, width, height, path } = view;
  const x = (lon) => ((lon - west) / (east - west)) * 100;
  const y = (lat) => ((north - lat) / (north - south)) * 100;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
        <path d={path} fill="#f3e6bd" stroke="#8d8a6c" strokeWidth="0.7" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {boxes.map((b) => (
        <span
          key={b.west}
          className="absolute border-2 border-[#c4452d]"
          style={{ left: `${x(b.west)}%`, top: `${y(b.north)}%`, width: `${x(b.east) - x(b.west)}%`, height: `${y(b.south) - y(b.north)}%` }}
        />
      ))}
      {pins.map((p) => {
        const on = (p.ids ?? [p.id]).includes(selected);
        const side = { left: 'right-full mr-1', right: 'left-full ml-1', above: 'bottom-full left-1/2 -translate-x-1/2', below: 'top-full left-1/2 -translate-x-1/2' }[p.side ?? 'right'];
        return (
          <button
            key={p.name}
            onClick={() => onSelect(p.id)}
            aria-pressed={on}
            className="absolute -translate-x-1/2 -translate-y-1/2 p-1 text-[0.7rem] md:text-sm leading-tight"
            style={{ left: `${x(p.lon)}%`, top: `${y(p.lat)}%` }}
          >
            {!p.boxed && <span className={`block w-3 h-3 rounded-full border-2 border-[#16302f] ${on ? 'bg-[#c4452d]' : 'bg-white'}`} />}
            <span style={{ textShadow: '0 0 3px #f3e6bd, 0 0 3px #f3e6bd, 0 0 5px #f3e6bd' }} className={`absolute whitespace-nowrap ${side} ${side.includes('full m') ? 'top-1/2 -translate-y-1/2' : ''} ${on ? 'font-bold underline underline-offset-4' : 'font-medium'}`}>{p.name}</span>
          </button>
        );
      })}
    </div>
  );
}

const byId = (id, side) => ({ ...places.find((p) => p.id === id), side });

export default function MapSketch() {
  const [id, setId] = useState('sf');
  const place = places.find((p) => p.id === id);
  const shared = { selected: id, onSelect: setId };

  return (
    <main className="min-h-screen md:h-screen flex flex-col md:flex-row bg-[#a9d3dc] text-[#16302f] font-literata">
      <Switcher current="map" />
      <div className="md:h-full md:flex-1 min-w-0 md:overflow-y-auto pb-5 md:pb-20">
        <h1 className="px-5 md:px-8 pt-5 md:pt-7 pb-3 text-2xl md:text-4xl font-bold tracking-tight">Joe Rupertus</h1>
        <MapView
          {...shared}
          view={map.world}
          boxes={[map.california, map.eastcoast]}
          pins={[
            { name: 'California', id: 'sf', ids: ['sf', 'marin', 'yosemite'], lat: 37.8, lon: -121.1, side: 'below', boxed: true },
            { name: 'East Coast', id: 'princeton', ids: ['princeton', 'nyc'], lat: 40.3, lon: -73.9, side: 'right', boxed: true },
            byId('switzerland', 'above'),
            byId('yokohama', 'above'),
          ]}
        />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5 px-5 md:px-8 mt-4 md:mt-6 items-start">
          <MapView {...shared} view={map.california} className="border-2 border-[#c4452d]" pins={[byId('sf', 'below'), byId('marin', 'above'), byId('yosemite', 'above')]} />
          <MapView {...shared} view={map.eastcoast} className="border-2 border-[#c4452d]" pins={[byId('princeton', 'below'), byId('nyc', 'above')]} />
          <button
            onClick={() => setId('home')}
            aria-pressed={id === 'home'}
            className="col-span-2 md:col-span-1 flex items-center gap-3 text-left text-sm py-2"
          >
            <img src="/images/home/icon-omega.png" alt="" className="w-10 h-10 rounded-[22%]" />
            <span className={id === 'home' ? 'font-bold underline underline-offset-4' : 'font-medium'}>Home, 2020</span>
          </button>
        </div>
      </div>

      <section aria-live="polite" className="bg-white md:w-[24rem] shrink-0 md:h-full md:overflow-y-auto px-5 md:px-7 pt-6 md:pt-8 pb-20 border-t-2 md:border-t-0 md:border-l-2 border-[#16302f]">
        <h2 className="text-2xl font-bold tracking-tight">{place.name}</h2>
        <p className="mt-2 text-sm md:text-base leading-snug">{place.text}</p>
        {place.photo && <img src={`/images/home/photo-${place.photo}.jpg`} alt={`Photo from ${place.name}`} className="w-full mt-4 max-h-72 object-cover" />}
        <ul className="mt-5 space-y-4">
          {place.items.map((item) => (
            <li key={item.href}>
              <a href={item.href} {...(item.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} className="group flex gap-4 items-start">
                <img src={item.image} alt="" className={item.icon ? 'w-14 h-14 rounded-[22%]' : 'w-28 aspect-video object-cover'} />
                <span className="text-sm leading-snug">
                  <span className="block font-semibold group-hover:underline underline-offset-4">{item.title}</span>
                  <span className="block mt-1 text-xs text-neutral-600">{item.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
