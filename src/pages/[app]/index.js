import Layout from 'src/components/layout';
import Head from 'next/head';
import { getAllAppIDs, getAppData } from '/lib/apps';

import Landing_Planetaria from '/src/pages/landing/planetaria.js';
import Landing_Omega from '/src/pages/landing/omega.js';
import Landing_BitsAndBobs from '/src/pages/landing/bitsandbobs.js';
import Landing_Countdown from '/src/pages/landing/countdown.js';
import Landing_RoomOfThoughts from '/src/pages/landing/roomofthoughts.js';

export async function getStaticProps({ params }) {
  const app = await getAppData(params.app);

  return {
    props: {
      app,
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

// the color at the top of each of these pages, so that the links blend in
const tops = { omega: '#b4cbfb', planetaria: '#00000a', bitsandbobs: '#fff4e4', countdown: '#fbd5d7' };

export default function Home({ app }) {

  const component = () => {
    switch (app.string) {
      case 'planetaria':
        return <Landing_Planetaria link={app.link} />;
      case 'omega':
        return <Landing_Omega link={app.link} />;
      case 'bitsandbobs':
        return <Landing_BitsAndBobs link={app.link} />;
      case 'countdown':
        return <Landing_Countdown link={app.link} />;
      case 'roomofthoughts':
        return <Landing_RoomOfThoughts link={app.link} />;
      default:
        return <div>App not found</div>;
    }
  };

  return (
    <Layout app={app} top={tops[app.string]}>
      <Head>
        <title>{app.name}</title>
      </Head>
    
      {component()}
      
    </Layout>
  );
}

function strip(html, views)  {
  Object.keys(views).forEach(key => {
    html = html.replace(key, "");
  });
  return html;
}

export function OtherView({ html, views }) {
  let viewComponent = null;

  Object.keys(views).forEach(key => {
    if (html.includes(key)) {
        viewComponent = views[key]; // Set viewComponent to the associated view
    }
  });

  return (
      viewComponent
  );
}
