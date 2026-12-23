import Head from 'next/head';
import Link from 'next/link';

const name = 'Joe Rupertus';
const link = 'underline-offset-4 decoration-1 hover:underline';

// Every page outside the town: a link back to it, and on an app's pages (in the app's own color) the links to the rest of them.
// `top` is the color behind the links, if it isn't the app's own.
export default function Layout({ children, app, top }) {
  const text = !app ? 'text-neutral-900 dark:text-neutral-100' : app.theme === 'dark' ? 'text-white' : 'text-neutral-900';
  return (
    <div className={`min-h-screen flex flex-col ${app ? '' : 'bg-[#ebebeb] dark:bg-neutral-950'}`} style={app && { background: top || `#${app.backgroundColor}` }}>
      <Head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content={name} />
        <meta property="og:image" content="https://www.joerup.com/images/home/share.jpg" />
        <meta property="og:title" content={name} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <nav className={`flex flex-wrap items-center justify-between gap-x-2 md:gap-x-6 gap-y-3 px-4 md:px-[30px] py-4 md:py-6 font-literata text-sm md:text-base leading-snug ${text}`}>
        <Link href="/" className={`group text-inherit italic ${link}`}>
          <svg viewBox="0 0 16 10" className="inline-block w-[1em] mr-[0.45em] transition-transform group-hover:-translate-x-[3px]" aria-hidden="true"><path d="M15 5 H2 M6 1 L1.500 5 L6 9" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" /></svg>
          back to town
        </Link>
        {app && (
          <>
            <Link href={`/${app.string}`} className={`md:ml-auto flex items-center gap-2 text-inherit font-bold ${link}`}>
              <img src={`/images/home/icon-${app.string}.png`} alt="" className="w-6 h-6 md:w-7 md:h-7 rounded-md" />
              {app.name}
            </Link>
            <div className="w-full md:w-auto flex justify-end gap-5 md:gap-6">
              {['Updates', 'Support', 'Privacy'].map((page) => <Link key={page} href={`/${app.string}/${page.toLowerCase()}`} className={`text-inherit ${link}`}>{page}</Link>)}
            </div>
          </>
        )}
      </nav>
      <main className={`flex-grow ${top ? 'bg-white' : ''}`}>{children}</main>
    </div>
  );
}
