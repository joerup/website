import fs from 'fs';
import path from 'path';
import { remark } from 'remark';
import html from 'remark-html';
import Head from 'next/head';
import Layout, { siteTitle } from '../components/layout-home';
import { getSortedAppsData } from '/lib/apps';
import { getLatestVideos } from '/lib/youtube';
import Links from '../components/links';
import Research from '../components/research';
import Apps from '../components/apps';
import Videos from '../components/videos';
import { forwardRef, useEffect, useRef } from 'react';
import { useActiveSection } from '../context/ActiveSectionContext';
import { ActiveSectionProvider } from '../context/ActiveSectionContext';

const tagline = 'I like creating things that people find useful and fun.';

const photos = [
  { src: 'landsend', alt: 'Joe at Lands End in San Francisco' },
  { src: 'lakecarnegie', alt: 'Sunset over Lake Carnegie in Princeton' },
  { src: 'nassau', alt: 'Nassau Hall in the fall' },
];

// Heading on the left, content on the right
const Section = forwardRef(function Section({ id, title, children }, ref) {
  return (
    <section
      id={id}
      ref={ref}
      className="grid md:grid-cols-12 gap-x-8 gap-y-5 py-10 md:py-14 border-t border-neutral-300 dark:border-neutral-800"
    >
      <h2 className="md:col-span-3 text-xl font-bold leading-snug">{title}</h2>
      <div className="md:col-span-9 min-w-0">{children}</div>
    </section>
  );
});

export async function getStaticProps() {
  const apps = getSortedAppsData();
  const bioMarkdown = fs.readFileSync(path.join(process.cwd(), 'data', 'bio.md'), 'utf8');
  const aboutMarkdown = fs.readFileSync(path.join(process.cwd(), 'data', 'about.md'), 'utf8');
  const location = fs.readFileSync(path.join(process.cwd(), 'data', 'location.md'), 'utf8').trim();
  const bio = (await remark().use(html).process(bioMarkdown)).toString();
  const about = (await remark().use(html).process(aboutMarkdown)).toString();
  const videos = await getLatestVideos();
  return {
    // Rebuild in the background at most once an hour so new uploads appear on their own
    revalidate: 3600,
    props: {
      apps,
      bio,
      about,
      location,
      videos,
    },
  };
}

function HomeContent({ apps, bio, about, location, videos }) {
  const sections = useRef([]);
  const { setActiveSection } = useActiveSection();

  useEffect(() => {
    const handleScroll = () => {
      // Get all sections
      const sectionElements = sections.current.filter(Boolean);
      
      // Only proceed if we have sections
      if (sectionElements.length === 0) return;
      
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        setActiveSection(sectionElements[sectionElements.length - 1].id);
        return;
      }

      // Otherwise it's the last section whose top has passed the upper part of the screen
      const line = window.innerHeight * 0.35;
      const current = sectionElements.filter((el) => el.getBoundingClientRect().top <= line).pop();
      setActiveSection(current ? current.id : null);
    };

    // Add scroll listener
    window.addEventListener('scroll', handleScroll);
    // Initial check
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [setActiveSection]);

  return (
    <Layout home apps={apps}>
      <Head>
        <title>{siteTitle}</title>
      </Head>

      <div className="max-w-5xl mx-auto px-5 md:px-8 font-literata text-neutral-900 dark:text-neutral-100">
        <section id="hero" className="pt-4 md:pt-32 pb-12 md:pb-20 grid md:grid-cols-12 gap-x-12 gap-y-7 items-center">
          <div className="md:col-span-7">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Joe Rupertus</h1>
            <p className="mt-3 text-lg md:text-xl leading-snug text-balance">{tagline}</p>
            <div className="bio mt-5 text-sm md:text-base text-neutral-700 dark:text-neutral-300" dangerouslySetInnerHTML={{ __html: bio }} />
            <Links className="mt-5 text-sm md:text-base" />
          </div>
          <img
            src="/images/home/hero.jpg"
            alt="Joe standing between two columns with his arms outstretched, wearing his Princeton class of 2026 jacket"
            className="order-first md:order-none md:col-span-5 w-full aspect-[3/2] object-cover"
          />
        </section>

        <Section id="research" title="Research" ref={el => sections.current[0] = el}>
          <Research />
        </Section>

        <Section id="videos" title="Videos" ref={el => sections.current[1] = el}>
          <Videos videos={videos} />
          <a
            href="https://youtube.com/@joerup"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 text-sm text-neutral-900 dark:text-neutral-100 underline underline-offset-4 hover:decoration-2"
          >
            See all on YouTube
          </a>
        </Section>

        <Section id="about" title="About" ref={el => sections.current[2] = el}>
          <div className="bio max-w-2xl text-sm md:text-base text-neutral-700 dark:text-neutral-300">
            <div dangerouslySetInnerHTML={{ __html: about }} />
            <p className="mt-4">{location}</p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 md:gap-4">
            {photos.map(({ src, alt }) => (
              <img key={src} src={`/images/home/photo-${src}.jpg`} alt={alt} loading="lazy" className="w-full aspect-[4/3] object-cover" />
            ))}
          </div>
        </Section>

        <Section id="apps" title="Apps" ref={el => sections.current[3] = el}>
          <Apps apps={apps} />
        </Section>
      </div>
    </Layout>
  );
}

export default function Home(props) {
  return (
    <ActiveSectionProvider>
      <HomeContent {...props} />
    </ActiveSectionProvider>
  );
}

