import { nextHoliday } from '../components/sketch/objects';
import { getVideosSince } from '../../lib/youtube';

// The Glance page: the town's sky with everything in a list. The same component as the town (index.js).
export { default } from '../components/sketch/town';

export async function getStaticProps() {
  return {
    props: { videos: await getVideosSince('2026-07-01T00:00:00-07:00'), holiday: nextHoliday(), list: true },
    revalidate: 3600,
  };
}
