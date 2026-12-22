import Desk from '../../components/sketch/desk';
import { getVideosSince } from '../../../lib/youtube';

export default function DeskSketch({ videos }) {
  return <Desk videos={videos} />;
}

export async function getStaticProps() {
  return {
    props: { videos: await getVideosSince('2026-07-01T00:00:00-07:00') },
    revalidate: 3600,
  };
}
