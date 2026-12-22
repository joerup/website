import { useEffect, useState } from 'react';

// "3 days ago", "1 month ago"
export function timeAgo(date, now) {
  const days = Math.floor((now - new Date(date)) / 86400000);
  if (days < 1) return 'today';
  const [n, unit] =
    days < 14 ? [days, 'day'] : days < 30 ? [Math.floor(days / 7), 'week'] : days < 365 ? [Math.floor(days / 30), 'month'] : [Math.floor(days / 365), 'year'];
  return `${n} ${unit}${n === 1 ? '' : 's'} ago`;
}

// Flip through the videos with the arrows. Pressing play swaps the picture for the real video.
export default function Tv({ videos }) {
  const [channel, setChannel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(null);
  // worked out in the browser, so it's right even when the page was built days ago
  useEffect(() => setNow(Date.now()), []);
  const video = videos[channel];
  const turn = (by) => setChannel((c) => (c + by + videos.length) % videos.length);
  const button = 'w-9 h-9 rounded-full bg-[#e9dfc8] text-[#33241a] flex items-center justify-center shadow active:translate-y-px';
  const arrow = (d) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
      <path d={d} />
    </svg>
  );

  return (
    <div className="relative pt-[16%]">
      <span className="absolute left-[47%] top-0 w-[3px] h-[18%] bg-neutral-500 origin-bottom -rotate-[32deg]" />
      <span className="absolute left-[52%] top-0 w-[3px] h-[18%] bg-neutral-500 origin-bottom rotate-[32deg]" />
      <div className="relative bg-[#7a4a2b] rounded-2xl p-[4.5%] shadow-xl">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black border-4 border-[#241811]">
          {playing ? (
            <iframe
              key={video.id}
              className="tv-video absolute inset-0 w-full h-full"
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button onClick={() => setPlaying(true)} aria-label={`Play ${video.title}`} className="absolute inset-0 w-full h-full">
              <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" className="w-full h-full object-cover" />
              <span className="absolute inset-0" style={{ background: 'repeating-linear-gradient(rgba(0,0,0,.16) 0 1px, transparent 1px 3px)' }} />
              <span className="absolute left-2 bottom-2 flex items-center gap-1.5 px-2 py-1 bg-black/70 text-white text-xs">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                Play
              </span>
            </button>
          )}
        </div>
        <div className="mt-3 flex items-center gap-2 text-[#f6ead2]">
          <p className="flex-1 min-w-0 text-xs md:text-sm leading-tight" aria-live="polite">
            <span className="block truncate font-bold">{video.title}</span>
            <span className="block mt-0.5 opacity-80">{now ? timeAgo(video.published, now) : '\u00a0'}</span>
          </p>
          <button onClick={() => turn(-1)} aria-label="Previous video" className={button}>{arrow('M15 5l-7 7 7 7')}</button>
          <button onClick={() => turn(1)} aria-label="Next video" className={button}>{arrow('M9 5l7 7-7 7')}</button>
        </div>
      </div>
    </div>
  );
}
