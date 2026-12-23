import Head from 'next/head';
import Link from 'next/link';
import { links } from '../components/links';
import about from '../../data/about.json';
import research from '../../data/research.json';
import { getVideosSince } from '../../lib/youtube';

// The plain version of the town (components/sketch/town.js): the same things in the same order, as simple text.

const apps = [
  ['omega', 'Omega'],
  ['planetaria', 'Planetaria'],
  ['bitsandbobs', 'Bits & Bobs'],
  ['countdown', 'Countdown'],
];
const papers = ['abitofclarification', 'digitaltwins', 'roomofthoughts'];

export async function getStaticProps() {
  return {
    props: {
      papers: papers.map((id) => {
        const { title, date } = research.find((paper) => paper.id === id);
        return { id, title, year: date.slice(0, 4) };
      }),
      videos: await getVideosSince('2026-07-01T00:00:00-07:00'),
    },
    // Rebuild in the background at most once an hour so new uploads appear on their own
    revalidate: 3600,
  };
}

const Section = ({ id, title, children }) => (
  <section id={id} className="mt-10">
    <h2 className="font-bold">{title}</h2>
    <ul className="mt-2 space-y-2">{children}</ul>
  </section>
);

const link = 'text-inherit underline underline-offset-4 decoration-1 hover:decoration-2';

export default function Home({ papers, videos }) {
  return (
    <div className="min-h-screen bg-[#ebebeb] dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-literata text-base leading-snug">
      <Head>
        <title>Joe Rupertus</title>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content="I like creating things that people find useful and fun." />
        <meta property="og:title" content="Joe Rupertus" />
      </Head>
      <main className="max-w-xl mx-auto px-5 py-12 md:py-20">
        <h1 className="text-xl font-bold">Joe Rupertus</h1>
        <p className="mt-1">I like creating things that people find useful and fun.</p>
        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
          {links.map(([name, href]) => (
            <li key={name}><a href={href} className={link}>{name}</a></li>
          ))}
        </ul>
        <Section id="apps" title="Apps">
          {apps.map(([id, name]) => <li key={id}><Link href={`/${id}`} className={link}>{name}</Link></li>)}
        </Section>
        <Section id="research" title="Research">
          {papers.map(({ id, title, year }) => <li key={id}><Link href={`/research/${id}`} className={link}>{title}</Link> ({year})</li>)}
        </Section>
        <Section id="videos" title="Videos">
          {videos.map(({ id, title }) => <li key={id}><a href={`https://www.youtube.com/watch?v=${id}`} className={link}>{title}</a></li>)}
        </Section>
        <section id="about" className="mt-10">
          <h2 className="font-bold">About</h2>
          {[...about.note, about.location].map((paragraph) => <p key={paragraph} className="mt-2">{paragraph}</p>)}
        </section>
      </main>
    </div>
  );
}
