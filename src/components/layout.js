import Head from 'next/head';

const name = 'Joe Rupertus';

// A paper's page. (The apps' pages have a layout of their own, layout-app.js.)
export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#ebebeb] dark:bg-neutral-950">
      <Head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content={name} />
        <meta property="og:image" content="https://www.joerup.com/images/home/share.jpg" />
        <meta property="og:title" content={name} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <main className="pt-10 md:pt-12">{children}</main>
    </div>
  );
}
