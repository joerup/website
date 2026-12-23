import Link from 'next/link';
import { links } from '../components/links';
import PageInfo from '../components/page-info';
import Views from '../components/views';
import about from '../../data/about.json';
import appData from '../../data/apps.json';
import research from '../../data/research.json';
import roles from '../../data/roles.json';
import { getVideosSince } from '../../lib/youtube';

// The town (components/sketch/town.js) without the drawings: the same things in the same order, laid out like a resume, with work experience first.

const devices = { iOS: 'iPhone', iPadOS: 'iPad', visionOS: 'Vision Pro' };
const apps = [
  ['omega', 'Omega', 'A scientific calculator'],
  ['planetaria', 'Planetaria', 'An interactive Solar System simulator'],
  ['bitsandbobs', 'Bits & Bobs', 'A tracker for collections'],
  ['countdown', 'Countdown', 'A countdown maker for upcoming events'],
].map(([id, name, note]) => ({ id, name, note, runsOn: appData.find((app) => app.string === id).platforms.map((platform) => devices[platform]).join(', ') }));
const papers = [
  ['abitofclarification', 'Senior thesis, Princeton University'],
  ['digitaltwins', 'CHI 2025 Late Breaking Work, Yokohama, Japan'],
  ['roomofthoughts', 'Junior independent work, Princeton University'],
].map(([id, venue]) => {
  const { title, authors, date } = research.find((paper) => paper.id === id);
  return { id, title, authors, venue, year: date.slice(0, 4) };
});
const month = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'America/Los_Angeles' });

export async function getStaticProps() {
  const videos = await getVideosSince('2026-07-01T00:00:00-07:00');
  return {
    props: { videos: videos.slice(0, 8).map(({ id, title, published }) => ({ id, title, date: month(published) })) },
    // Rebuild in the background at most once an hour so new uploads appear on their own
    revalidate: 3600,
  };
}

const quiet = 'text-neutral-600 dark:text-neutral-400';
const link = 'underline-offset-4 decoration-1 hover:underline';

const Section = ({ id, title, children }) => (
  <section id={id} className="mt-10">
    <h2 className="mb-4 pb-1.5 border-b border-neutral-400 dark:border-neutral-700 font-bold">{title}</h2>
    {children}
  </section>
);

// on a phone, the dates go under the company
const Job = ({ position, company, note, startDate, endDate, icon }) => (
  <li className="flex items-start gap-3.5 md:gap-4">
    <img src={`/images/experience/${icon}`} alt="" className="flex-none w-12 h-12 rounded-[11px] object-cover" />
    <div className="flex-1 min-w-0">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-semibold">{position}</p>
        <p className={`hidden md:block flex-none text-sm ${quiet}`}>{startDate} – {endDate}</p>
      </div>
      <p className="text-[15px]">{company}</p>
      <p className={`md:hidden text-[15px] ${quiet}`}>{startDate} – {endDate}</p>
      <p className={`mt-0.5 text-[15px] text-pretty ${quiet}`}>{note}</p>
    </div>
  </li>
);

// what it is, and what it runs on
const App = ({ id, name, note, runsOn }) => (
  <li className="flex items-center gap-3.5 md:gap-4">
    <img src={`/images/home/icon-${id}.png`} alt="" loading="lazy" className="flex-none w-12 h-12 rounded-[11px] object-cover" />
    <div className="flex-1 min-w-0">
      <p className="font-semibold"><Link href={`/${id}`} className={`text-inherit ${link}`}>{name}</Link></p>
      <p className={`text-[15px] ${quiet}`}>{note}</p>
    </div>
    <p className={`hidden md:block flex-none text-sm ${quiet}`}>{runsOn}</p>
  </li>
);

// like an entry in a list of publications: the year, the full title, who wrote it and where it was presented
const Paper = ({ id, title, authors, venue, year }) => (
  <li className="flex gap-4 md:gap-6">
    <p className={`flex-none w-9 text-[15px] leading-[22px] tabular-nums ${quiet}`}>{year}</p>
    <div className="flex-1 min-w-0">
      <p className="font-semibold"><Link href={`/research/${id}`} className={`text-inherit ${link}`}>{title}</Link></p>
      <p className={`mt-1 text-[15px] ${quiet}`}>
        {authors.map((author, i) => (
          <span key={author}>{i > 0 && ', '}{author === 'Joseph Rupertus' ? <span className="font-semibold text-neutral-900 dark:text-neutral-100">{author}</span> : author}</span>
        ))}
      </p>
      <p className={`text-[15px] italic ${quiet}`}>{venue}</p>
    </div>
  </li>
);

const Video = ({ id, title, date }) => (
  <li>
    <a href={`https://www.youtube.com/watch?v=${id}`} className="group block text-inherit">
      <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" className="w-full aspect-video rounded object-cover" />
      <p className="mt-2 text-sm font-semibold leading-tight line-clamp-3 underline-offset-2 decoration-1 group-hover:underline">{title}</p>
    </a>
    <p className={`mt-0.5 text-[13px] ${quiet}`}>{date}</p>
  </li>
);

export default function Portfolio({ videos }) {
  return (
    <div className="relative min-h-screen bg-[#ebebeb] dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-literata text-base leading-snug">
      <PageInfo path="/portfolio" />
      <Views at="/portfolio" />
      <main className="max-w-2xl mx-auto px-5 pt-16 pb-12 md:py-20">
        <header className="flex flex-col md:flex-row items-center gap-4 md:gap-6 text-center md:text-left">
          <img src="/images/home/profile.jpg" alt="Joe Rupertus" className="flex-none w-28 h-28 rounded-full object-cover" />
          <div>
            <h1 className="text-[32px] md:text-4xl font-bold leading-none whitespace-nowrap">Joe Rupertus</h1>
            <p className="mt-2.5 text-balance">I like creating things that people find useful and fun.</p>
            <ul className="mt-1.5 md:-ml-2 flex justify-center md:justify-start">
              {links.map(([name, href, icon]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className={`block p-2 ${quiet} hover:text-neutral-900 dark:hover:text-neutral-100`}>
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true"><path d={icon} /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </header>
        <Section id="experience" title="Experience">
          <ul className="space-y-5">{roles.map((role) => <Job key={role.id} {...role} />)}</ul>
        </Section>
        <Section id="apps" title="Apps">
          <ul className="space-y-4">{apps.map((app) => <App key={app.id} {...app} />)}</ul>
        </Section>
        <Section id="research" title="Research">
          <ul className="space-y-5">{papers.map((paper) => <Paper key={paper.id} {...paper} />)}</ul>
        </Section>
        <Section id="videos" title="Videos">
          <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5">{videos.map((video) => <Video key={video.id} {...video} />)}</ul>
        </Section>
        <Section id="about" title="About">
          <div className="space-y-4 leading-relaxed">{about.note.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </Section>
      </main>
    </div>
  );
}
