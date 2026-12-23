import { Html, Head, Main, NextScript } from 'next/document';
import apps from '../../data/apps.json';

// Dark if the visitor's device is, set before first paint so it never flashes. The apps' pages have colors of their own, so not on those.
const themeScript = `if (!/^\\/(${apps.map((app) => app.string).join('|')})(\\/|$)/.test(location.pathname) && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark')`;

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
