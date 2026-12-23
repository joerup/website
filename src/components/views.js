import Link from 'next/link';
import { useRouter } from 'next/router';

// The switch at the top of the town and the Glance page, in the same place on both. They're under the same sky, so that stays as it is while
// the town drops away or comes up, and the name and whatever's in the sky glide to where they are on the other one. (Browsers that can't do that just go to the other page.)
const views = [['/', 'Explore', 'explore'], ['/portfolio', 'Glance', 'glance']];

export default function Views({ at }) {
  const router = useRouter();
  const go = (href) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (href === at) { e.preventDefault(); return; }
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    // what glides is only named while it does, since the calendar has a transition of its own
    const root = document.documentElement;
    root.classList.add('switching');
    // from further down the page, the town has that much further to go
    root.style.setProperty('--fall', `calc(42vh + ${window.scrollY}px)`);
    const change = document.startViewTransition(() => router.push(href));
    change.finished.catch(() => {}).then(() => root.classList.remove('switching'));
    // it's skipped if the page takes too long, which is fine
    [change.ready, change.finished].forEach((step) => step.catch(() => {}));
  };
  return (
    <nav className="views font-literata" aria-label="View">
      <span className="views-here" style={{ left: at === '/' ? 3 : '50%' }} />
      {views.map(([href, name, id]) => (
        <Link key={href} href={href} onClick={go(href)} aria-current={href === at ? 'page' : undefined} style={{ viewTransitionName: `views-${id}` }}>{name}</Link>
      ))}
      <style jsx global>{`
        .views { --bar: rgba(0, 0, 0, 0.08); --here: #fff; --text: #525252; --chosen: #171717; }
        .dark .views { --bar: rgba(255, 255, 255, 0.1); --here: rgba(255, 255, 255, 0.17); --text: #a3a3a3; --chosen: #f5f5f5; }
        .town .views { --bar: rgba(32, 78, 124, 0.4); --here: rgba(255, 255, 255, 0.92); --text: #fff; --chosen: #2c5a86; }
        .town.night .views { --bar: rgba(174, 183, 218, 0.16); --here: rgba(174, 183, 218, 0.26); --text: #aeb7da; --chosen: #eef3ff; }
        .views { position: absolute; z-index: 5; top: 14px; left: 50%; display: grid; grid-template-columns: 1fr 1fr; width: 164px; height: 34px; margin-left: -82px; padding: 3px; border-radius: 17px; background: var(--bar); font-size: 14px; font-weight: 600; line-height: 28px; text-align: center; view-transition-name: views; }
        .views-here { position: absolute; top: 3px; width: calc(50% - 3px); height: 28px; border-radius: 14px; background: var(--here); view-transition-name: views-here; }
        .views a, .views a:hover { position: relative; z-index: 1; border-radius: 14px; color: var(--text); }
        .views a[aria-current], .views a[aria-current]:hover { color: var(--chosen); cursor: default; }
        .views a:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
        /* bigger for a finger than it looks */
        .views a::after { content: ''; position: absolute; inset: -9px 0; }
        ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 0.6s; }
        ::view-transition-group(views-here) { animation-duration: 0.4s; animation-timing-function: cubic-bezier(0.3, 0.8, 0.3, 1); }
        @media (min-width: 768px) {
          .switching .balloon { view-transition-name: var(--glide); }
          .switching .cloud-name { view-transition-name: cloud-name; }
          .switching .tagline { view-transition-name: tagline; }
          .switching .clouds { view-transition-name: clouds; }
          .switching .flock { view-transition-name: birds; }
          .switching .planes { view-transition-name: planes; }
          .switching .far { view-transition-name: mountains; }
          .switching .treeline { view-transition-name: treeline; }
          .switching .nearer { view-transition-name: nearer-trees; }
          .switching .nearest { view-transition-name: nearest-trees; }
          .switching .town:not(.strip) .scene { view-transition-name: buildings; }
          .switching .strip .below { view-transition-name: list; }
        }
        .switching::view-transition-group(*) { animation-duration: 0.65s; animation-timing-function: cubic-bezier(0.45, 0, 0.15, 1); }
        .switching::view-transition-old(*), .switching::view-transition-new(*) { animation-duration: 0.65s; }
        .switching::view-transition-group(views-here) { animation-duration: 0.4s; }
        /* the town is the closest, so it goes the furthest, in step with everything behind it */
        .switching::view-transition-old(buildings) { animation: town-away 0.65s cubic-bezier(0.45, 0, 0.15, 1) both; }
        .switching::view-transition-new(buildings) { animation: town-back 0.65s cubic-bezier(0.45, 0, 0.15, 1) both; }
        .switching::view-transition-old(list) { animation: list-away 0.35s ease-in both; }
        .switching::view-transition-new(list) { animation: list-away 0.55s ease-in 0.12s reverse both; }
        @keyframes town-away { to { transform: translateY(var(--fall, 42vh)); } }
        @keyframes town-back { from { transform: translateY(42vh); } }
        @keyframes list-away { to { opacity: 0; transform: translateY(16vh); } }
      `}</style>
    </nav>
  );
}
