import Town from '../components/sketch/town';
import { getVideosSince } from '../../lib/youtube';
import { nextHoliday } from '../components/sketch/objects';

export default function Home({ videos, holiday }) {
  return <Town videos={videos} holiday={holiday} />;
}

export async function getStaticProps() {
  return {
    props: { videos: await getVideosSince('2026-07-01T00:00:00-07:00'), holiday: nextHoliday() },
    revalidate: 3600,
  };
}
