import Head from 'next/head';
import Link from 'next/link';

const name = 'Joe Rupertus';
const link = 'underline-offset-4 decoration-1 hover:underline';

// A page of the site that isn't the town or one of the apps' (they have a layout of their own, layout-app.js): it has a link back to the town
export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#ebebeb] dark:bg-neutral-950">
      <Head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content={name} />
        <meta property="og:image" content="https://www.joerup.com/images/home/share.jpg" />
        <meta property="og:title" content={name} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <nav className="flex items-center px-4 md:px-[30px] py-4 md:py-6 font-literata text-sm md:text-base leading-snug text-neutral-900 dark:text-neutral-100">
        <Link href="/" className={`group text-inherit italic ${link}`}>
          <svg viewBox="0 0 16 10" className="inline-block w-[1em] mr-[0.45em] transition-transform group-hover:-translate-x-[3px]" aria-hidden="true"><path d="M15 5 H2 M6 1 L1.500 5 L6 9" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" /></svg>
          back to town
        </Link>
      </nav>
      <main className="flex-grow">{children}</main>
    </div>
  );
}
