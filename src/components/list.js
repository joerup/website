import Link from 'next/link';
import { links } from './links';
import about from '../../data/about.json';
import appData from '../../data/apps.json';
import research from '../../data/research.json';
import roles from '../../data/roles.json';

// Everything in the town (sketch/town.js) without the drawings, laid out like a resume. It's the Glance page
// (pages/portfolio.js), and on phones it goes below the town. `dark:` goes by the town's own day and night there (tailwind.config.js).

// the last one is which of its pictures to show (in images/apps)
const apps = [
  ['omega', 'Omega', 'Scientific calculator', 'classic'],
  ['planetaria', 'Planetaria', 'Interactive Solar System simulator', 1],
  ['bitsandbobs', 'Bits & Bobs', 'Keep track of your collections', 1],
  ['countdown', 'Countdown', 'Countdown widget creator', 4],
].map(([id, name, note, picture]) => {
  const { backgroundColor, theme } = appData.find((app) => app.string === id);
  return { id, name, note, picture, color: `#${backgroundColor}`, dark: theme === 'dark' };
});
const papers = [
  ['abitofclarification', 'Senior thesis, Princeton University'],
  ['digitaltwins', 'CHI 2025 Late Breaking Work, Yokohama, Japan'],
  ['roomofthoughts', 'Junior independent work, Princeton University'],
].map(([id, venue]) => {
  const { title, authors, date } = research.find((paper) => paper.id === id);
  return { id, title, authors, venue, year: date.slice(0, 4) };
});
const month = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'America/Los_Angeles' });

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
    <img src={`/images/experience/${icon}`} alt="" className="flex-none w-12 h-12 rounded-full object-cover" />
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

// a card in the app's own color, which its picture is on too, running off the bottom: beside the words on a phone, under them otherwise
const App = ({ id, name, note, picture, color, dark }) => (
  <li>
    <Link href={`/${id}`} className={`group flex items-center md:flex-col md:items-stretch h-full overflow-hidden rounded-2xl ${dark ? 'text-white hover:text-white ring-1 ring-inset ring-white/15' : 'text-neutral-900 hover:text-neutral-900'}`} style={{ backgroundColor: color }}>
      <div className="flex-1 md:flex-none min-w-0 md:flex md:items-center md:gap-3.5 p-3.5 md:p-5">
        <img src={`/images/home/icon-${id}.png`} alt="" loading="lazy" className="flex-none w-11 h-11 md:w-14 md:h-14 rounded-[10px] md:rounded-[13px] object-cover" />
        <div className="mt-2.5 md:mt-0 min-w-0">
          <p className="font-bold md:text-lg leading-tight underline-offset-4 decoration-1 group-hover:underline">{name}</p>
          <p className="mt-0.5 text-sm md:text-[15px] leading-snug text-pretty opacity-80">{note}</p>
        </div>
      </div>
      <img src={`/images/apps/${id}-${picture}.webp`} alt="" loading="lazy" width="1000" height="750" className={`block w-1/2 md:w-full h-auto self-end md:self-auto md:mt-auto ${dark ? 'mix-blend-lighten' : ''}`} />
    </Link>
  </li>
);

// like an entry in a list of publications: the year, the full title, who wrote it and where it was presented
const Paper = ({ id, title, authors, venue, year }) => (
  <li className="flex gap-4 md:gap-6">
    <p className={`flex-none w-9 text-[15px] leading-[22px] tabular-nums ${quiet}`}>{year}</p>
    <div className="flex-1 min-w-0">
      <p className="font-semibold"><Link href={`/research/${id}`} className={`text-inherit ${link}`}>{title}</Link></p>
      <p className={`mt-1 text-[13px] ${quiet}`}>
        {authors.map((author, i) => (
          <span key={author}>{i > 0 && ', '}{author === 'Joseph Rupertus' ? <span className="font-semibold text-neutral-900 dark:text-neutral-100">{author}</span> : author}</span>
        ))}
      </p>
      <p className={`text-[15px] italic ${quiet}`}>{venue}</p>
    </div>
  </li>
);

const channel = links.find(([name]) => name === 'YouTube')[1];
const Video = ({ id, title, published, className }) => (
  <li className={className}>
    <a href={`https://www.youtube.com/watch?v=${id}`} className="group block text-inherit">
      <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" className="w-full aspect-video rounded object-cover" />
      <p className="mt-2 text-sm font-semibold leading-tight line-clamp-3 underline-offset-2 decoration-1 group-hover:underline">{title}</p>
    </a>
    <p className={`mt-0.5 text-[13px] ${quiet}`}>{month(published)}</p>
  </li>
);

export default function List({ videos }) {
  return (
    <>
      <Section id="apps" title="Apps">
        <ul className="grid md:grid-cols-2 gap-3 md:gap-4">{apps.map((app) => <App key={app.id} {...app} />)}</ul>
      </Section>
      <Section id="research" title="Research">
        <ul className="space-y-5">{papers.map((paper) => <Paper key={paper.id} {...paper} />)}</ul>
      </Section>
      <Section id="experience" title="Experience">
        <ul className="space-y-5">{roles.map((role) => <Job key={role.id} {...role} />)}</ul>
      </Section>
      {/* eight of them, or four on a phone */}
      <Section id="videos" title="Videos">
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5">{videos.slice(0, 8).map((video, i) => <Video key={video.id} {...video} className={i < 4 ? '' : 'hidden md:block'} />)}</ul>
        <a href={channel} target="_blank" rel="noopener noreferrer" className={`block w-fit mx-auto mt-4 py-2 font-semibold text-inherit ${link}`}>All Videos →</a>
      </Section>
      <Section id="about" title="About">
        <img src="/images/home/profile.jpg" alt="Joe Rupertus" loading="lazy" className="block w-32 h-32 mx-auto mt-6 mb-6 rounded-full object-cover" />
        <div className="space-y-4 leading-relaxed">{about.note.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </Section>
    </>
  );
}
