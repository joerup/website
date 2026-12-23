import { Analytics } from '@vercel/analytics/react'
import '../styles/global.css'
import '@fontsource/literata/400'
import '@fontsource/literata/500'
import '@fontsource/literata/600'
import '@fontsource/literata/700'

// Analytics counts visits to every page, on the site's Analytics tab at vercel.com. It's told which page it is, because the package's
// own version for Next can't work that out in this version of Next, and counts nothing.
export default function App({ Component, pageProps, router }) {
  return (
    <>
      <Component {...pageProps} />
      <Analytics route={router.pathname} path={router.asPath.split(/[?#]/)[0]} framework="next" />
    </>
  );
}
