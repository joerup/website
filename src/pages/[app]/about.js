import Layout from 'src/components/layout';
import Page from 'src/components/page';
import Head from 'next/head';
import { getAllAppIDs, getAppData, getAppRelatedData } from '/lib/apps';

export async function getStaticProps({ params }) {
  const app = await getAppData(params.app);
  const text = await getAppRelatedData(params.app, 'about');

  return {
    props: {
      app,
      text,
    },
  };
}

export async function getStaticPaths() {
  const paths = getAllAppIDs();
  return {
    paths,
    fallback: false,
  };
}

export default function About({ app, text }) {
  return (
    <Layout app={app}>
      <Head>
        <title>About | {app.name}</title>
      </Head>

      <Page title="About" theme={app.theme}>
        <div className={`markdown-content ${app.theme === 'dark' ? 'text-white' : 'text-gray-700'}`} dangerouslySetInnerHTML={{ __html: text.contentHtml }} />
      </Page>
    </Layout>
  );
}

