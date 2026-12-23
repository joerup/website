import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { upcoming } from './objects';

// The countdown calendar's pages, and with them the season (seasons.js). It opens on the next holiday, and each press goes on to the one after.
// `guess` is the next holiday as of when the page was made on the server, until the visitor's own date is known.
export default function useCalendar(guess) {
  const [events, setEvents] = useState(null);
  const [page, setPage] = useState(0);
  useEffect(() => setEvents(upcoming(new Date())), []);
  const next = () => {
    const turn = () => setPage((p) => p + 1);
    // one season fades into the next, where the browser can do that
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { turn(); return; }
    const change = document.startViewTransition(() => flushSync(turn));
    [change.ready, change.finished].forEach((step) => step.catch(() => {})); // it's cut short by pressing again
  };
  return { events, page, next, holiday: events ? events[page % events.length].name : guess };
}
