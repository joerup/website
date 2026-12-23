import Head from 'next/head';
import Lost from '../components/sketch/lost';

export default function NotFound() {
  return (
    <>
      <Head>
        <title>Page not found | Joe Rupertus</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Lost />
    </>
  );
}
