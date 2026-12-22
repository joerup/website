import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';

// Rough sketches only: small switcher so the ideas can be compared
export default function Switcher({ current }) {
  // the sketches are light only, so put dark mode back when leaving
  useEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    root.classList.remove('dark');
    return () => root.classList.toggle('dark', wasDark);
  }, []);
  return (
    <>
      <Head>
        <title>{`Sketch: ${current}`}</title>
        <meta name="robots" content="noindex" />
      </Head>
      <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[9999] flex gap-4 px-4 py-2 bg-white text-black text-xs border border-black">
        {['town', 'desk', 'map', 'letter'].map((name) => (
          <Link key={name} href={`/sketch/${name}`} className={name === current ? 'font-bold underline underline-offset-4' : ''}>
            {name}
          </Link>
        ))}
      </nav>
      <style jsx global>{`
        main a, main a:hover { color: inherit; }
      `}</style>
    </>
  );
}
