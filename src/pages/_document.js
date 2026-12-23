import { Html, Head, Main, NextScript } from 'next/document';

// Dark if the visitor's device is, set before first paint so it never flashes
const themeScript = "if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark')";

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
