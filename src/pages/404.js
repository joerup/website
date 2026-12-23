import Head from 'next/head';
import Lost from '../components/sketch/lost';
import { nextHoliday } from '../components/sketch/objects';

export default function NotFound({ holiday }) {
  return (
    <>
      <Head>
        <title>Page not found | Joe Rupertus</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Lost holiday={holiday} />
    </>
  );
}

export async function getStaticProps() {
  return { props: { holiday: nextHoliday() }, revalidate: 3600 };
}
