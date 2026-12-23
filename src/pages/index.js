import { nextHoliday } from '../components/sketch/objects';
import { getVideosSince } from '../../lib/youtube';

// The same component as the Glance page (portfolio.js), so that it stays as it is when you go from one to the other
export { default } from '../components/sketch/town';

export async function getStaticProps() {
  return {
    props: { videos: await getVideosSince('2026-07-01T00:00:00-07:00'), holiday: nextHoliday() },
    // Rebuild in the background at most once an hour so new uploads appear on their own
    revalidate: 3600,
  };
}
