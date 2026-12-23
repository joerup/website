import Link from 'next/link';
import { aboutToGlide } from './sketch/glide';

// The switch at the top of the town and the Glance page, in the same place on both. They're under the same sky, so that stays as it is while
// the town drops away or comes up, and the name and whatever's in the sky glide to where they are on the other one. (See glide.js.)
const views = [['/', 'Explore'], ['/portfolio', 'Glance']];

export default function Views({ at }) {
  const go = (href) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (href === at) { e.preventDefault(); return; }
    aboutToGlide();
  };
  return (
    <nav className="views font-literata" aria-label="View">
      <span className="views-here" style={{ left: at === '/' ? 3 : '50%' }} />
      {views.map(([href, name]) => (
        <Link key={href} href={href} onClick={go(href)} aria-current={href === at ? 'page' : undefined}>{name}</Link>
      ))}
      <style jsx global>{`
        .views { --bar: rgba(0, 0, 0, 0.08); --here: #fff; --text: #525252; --chosen: #171717; }
        .dark .views { --bar: rgba(255, 255, 255, 0.1); --here: rgba(255, 255, 255, 0.17); --text: #a3a3a3; --chosen: #f5f5f5; }
        .town .views { --bar: rgba(32, 78, 124, 0.4); --here: rgba(255, 255, 255, 0.92); --text: #fff; --chosen: #2c5a86; }
        .town.night .views { --bar: rgba(174, 183, 218, 0.16); --here: rgba(174, 183, 218, 0.26); --text: #aeb7da; --chosen: #eef3ff; }
        .views { position: absolute; z-index: 5; top: 14px; left: 50%; display: grid; grid-template-columns: 1fr 1fr; width: 164px; height: 34px; margin-left: -82px; padding: 3px; border-radius: 17px; background: var(--bar); font-size: 14px; font-weight: 600; line-height: 28px; text-align: center; }
        .views-here { position: absolute; top: 3px; width: calc(50% - 3px); height: 28px; border-radius: 14px; background: var(--here); transition: left 0.4s cubic-bezier(0.3, 0.8, 0.3, 1); }
        @media (prefers-reduced-motion: reduce) { .views-here { transition: none; } }
        .views a, .views a:hover { position: relative; z-index: 1; border-radius: 14px; color: var(--text); }
        .views a[aria-current], .views a[aria-current]:hover { color: var(--chosen); cursor: default; }
        .views a:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
        /* bigger for a finger than it looks */
        .views a::after { content: ''; position: absolute; inset: -9px 0; }
      `}</style>
    </nav>
  );
}
