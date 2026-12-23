import Layout from 'src/components/layout';
import Page from 'src/components/page';
import Head from 'next/head';
import { getAllAppIDs, getAppData, getAppRelatedData } from '/lib/apps';

export async function getStaticProps({ params }) {
  const app = await getAppData(params.app);
  const privacy = await getAppRelatedData(params.app, 'privacy');

  return {
    props: {
      app,
      privacy,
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

export default function Privacy({ app, privacy }) {
  return (
    <Layout app={app}>
      <Head>
        <title>Privacy Policy | {app.name}</title>
      </Head>

      <Page title="Privacy" theme={app.theme}>
        <p className={`${app.theme === 'dark' ? 'text-white' : 'text-gray-700'} mb-6 italic`}>Last Updated: {privacy.date}</p>
        <div className={`markdown-content ${app.theme === 'dark' ? 'text-white' : 'text-gray-700'}`} dangerouslySetInnerHTML={{ __html: privacy.contentHtml }} />
      </Page>
    </Layout>
  );
}

