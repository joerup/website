import Head from 'next/head';

const site = 'https://www.joerup.com';
const description = 'I like creating things that people find useful and fun.';

// What search engines and link previews show for the town and its plain version. The picture is the town by day, 1200 x 630.
export default function PageInfo({ path }) {
  return (
    <Head>
      <title>Joe Rupertus</title>
      <link rel="icon" href="/favicon.ico" />
      <link rel="canonical" href={`${site}${path}`} />
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${site}${path}`} />
      <meta property="og:title" content="Joe Rupertus" />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${site}/images/home/share.jpg`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="An illustrated town with an app store, a research library and a theater under the name Joe Rupertus" />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
  );
}
