import Head from 'next/head';
import Link from 'next/link';
import { links } from '../components/links';
import about from '../../data/about.json';
import appData from '../../data/apps.json';
import highlights from '../../data/highlights.json';
import research from '../../data/research.json';
import { getVideosSince } from '../../lib/youtube';

// The plain version of the town (components/sketch/town.js): the same things in the same order, laid out like a resume.

const apps = [
  ['omega', 'Omega', 'A scientific calculator'],
  ['planetaria', 'Planetaria', 'An interactive Solar System simulator'],
  ['bitsandbobs', 'Bits & Bobs', 'A tracker for collections'],
  ['countdown', 'Countdown', 'A countdown maker for upcoming events'],
].map(([id, name, note]) => ({ id, name, note, year: appData.find((app) => app.string === id).year }));
const papers = [
  ['abitofclarification', 'A Bit of Clarification', 'Senior thesis on multimodal input in AR'],
  ['digitaltwins', 'Redefining Research Crowdsourcing', 'AI digital twins for crowd work, presented at CHI'],
  ['roomofthoughts', 'Room of Thoughts', 'AI assistants in 3D space'],
].map(([id, name, note]) => ({ id, name, note, year: research.find((paper) => paper.id === id).date.slice(0, 4) }));
const month = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'America/Los_Angeles' });

export async function getStaticProps() {
  const videos = await getVideosSince('2026-07-01T00:00:00-07:00');
  return {
    props: { videos: videos.slice(0, 4).map(({ id, title, published }) => ({ id, title, date: month(published) })) },
    // Rebuild in the background at most once an hour so new uploads appear on their own
    revalidate: 3600,
  };
}

const quiet = 'text-neutral-600 dark:text-neutral-400';
const link = 'text-inherit underline-offset-4 decoration-1 hover:underline';

const Section = ({ id, title, children }) => (
  <section id={id} className="mt-10">
    <h2 className="pb-1.5 border-b border-neutral-400 dark:border-neutral-700 font-bold">{title}</h2>
    <ul className="mt-4 space-y-4">{children}</ul>
  </section>
);

// a small picture, a name with a line under it, and when
const Row = ({ href, image, fit = 'w-14 h-10 rounded', name, note, date }) => (
  <li className="flex items-center gap-3 md:gap-4">
    {image && <span className="flex-none w-14"><img src={image} alt="" loading="lazy" className={`${fit} object-cover`} /></span>}
    <div className="flex-1 min-w-0">
      <p className="font-semibold">{href ? <Link href={href} className={link}>{name}</Link> : name}</p>
      {note && <p className={`text-[15px] ${quiet}`}>{note}</p>}
    </div>
    {date && <p className={`flex-none text-sm md:text-[15px] tabular-nums ${quiet}`}>{date}</p>}
  </li>
);

export default function Home({ videos }) {
  return (
    <div className="min-h-screen bg-[#ebebeb] dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-literata text-base leading-snug">
      <Head>
        <title>Joe Rupertus</title>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content="I like creating things that people find useful and fun." />
        <meta property="og:title" content="Joe Rupertus" />
      </Head>
      <main className="max-w-2xl mx-auto px-5 py-12 md:py-20">
        <header className="flex items-center gap-4 md:gap-6">
          <img src="/images/home/profile.jpg" alt="Joe Rupertus" className="flex-none w-20 h-20 md:w-24 md:h-24 rounded object-cover" />
          <div>
            <h1 className="text-[27px] md:text-4xl font-bold leading-none whitespace-nowrap">Joe Rupertus</h1>
            <p className="mt-2 md:mt-2.5 text-[15px] md:text-base text-balance">I like creating things that people find useful and fun.</p>
            <p className={`hidden md:block mt-0.5 ${quiet}`}>{about.location}</p>
          </div>
        </header>
        <ul className="mt-6 flex flex-wrap gap-x-4 md:gap-x-5 gap-y-2">
          {links.map(([name, href]) => (
            <li key={name}><a href={href} className="text-inherit underline underline-offset-4 decoration-1 hover:decoration-2">{name}</a></li>
          ))}
        </ul>
        <Section id="apps" title="Apps">
          {apps.map(({ id, name, note, year }) => <Row key={id} href={`/${id}`} image={`/images/home/icon-${id}.png`} fit="w-11 h-11 rounded-[10px]" name={name} note={note} date={year} />)}
        </Section>
        <Section id="research" title="Research">
          {papers.map(({ id, name, note, year }) => <Row key={id} href={`/research/${id}`} image={`/images/home/research-${id}.jpg`} name={name} note={note} date={year} />)}
        </Section>
        <Section id="videos" title="Videos">
          {videos.map(({ id, title, date }) => <Row key={id} href={`https://www.youtube.com/watch?v=${id}`} image={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} name={title} date={date} />)}
        </Section>
        <Section id="about" title="About">
          {highlights.map(({ title, description }) => <Row key={title} name={title} note={description} />)}
        </Section>
      </main>
    </div>
  );
}
