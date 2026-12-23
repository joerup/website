import Head from 'next/head';
import Layout from '../components/layout';

// The website's own policy. (The apps each have one, at /[app]/privacy, about the app itself.)
const Section = ({ title, children }) => (
  <section className="border-t border-gray-200 dark:border-gray-700 pt-5 mt-6">
    <h2 className="text-base md:text-lg font-semibold mb-1 text-gray-900 dark:text-white">{title}</h2>
    {children}
  </section>
);
const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-900 dark:text-white underline underline-offset-4">{children}</a>;

export default function Privacy() {
  return (
    <Layout>
      <Head>
        <title>Privacy Policy | Joe Rupertus</title>
      </Head>
      <div className="container mx-auto px-4 pb-12 md:pb-16 max-w-2xl md:pt-8 font-literata text-sm md:text-base leading-relaxed text-gray-700 dark:text-gray-300">
        <h1 className="text-2xl md:text-4xl font-semibold mb-2 text-gray-900 dark:text-white">Privacy Policy</h1>
        <p className="italic mb-6">Last updated December 23, 2026</p>
        <p>This is about this website, joerup.com. Each of my apps has a privacy policy of its own, on the app&rsquo;s page.</p>
        <Section title="Visits">
          <p>I use <Out href="https://vercel.com/docs/analytics/privacy-policy">Vercel Web Analytics</Out> to see how many people visit and which pages they look at. It records the page, the site that linked to it, and the visitor&rsquo;s approximate location, device and browser. It doesn&rsquo;t use cookies, and it doesn&rsquo;t tell me who anyone is.</p>
        </Section>
        <Section title="Videos and fonts">
          <p>The videos and their pictures come from YouTube, and some pages load fonts from Google, so your browser connects to them to get those. Videos play in YouTube&rsquo;s privacy-enhanced player, and only once you press play. <Out href="https://policies.google.com/privacy">Google&rsquo;s privacy policy</Out> covers both.</p>
        </Section>
        <Section title="Messages">
          <p>If you send a message from an app&rsquo;s support page, what you write and your email address are sent to me through <Out href="https://www.emailjs.com/legal/privacy-policy/">EmailJS</Out>. I only use them to reply and to fix the problem.</p>
        </Section>
        <Section title="Questions">
          <p>Write to me at <a href="mailto:joerup2004@gmail.com" className="text-gray-900 dark:text-white underline underline-offset-4">joerup2004@gmail.com</a>. If any of this changes, I&rsquo;ll update this page and the date at the top.</p>
        </Section>
      </div>
    </Layout>
  );
}
