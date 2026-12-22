import Head from 'next/head'
import Footer from './footer.js'
import HeaderHome from './header-home'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { ActiveSectionProvider } from '../context/ActiveSectionContext'

const name = 'Joe Rupertus'
export const siteTitle = 'Joe Rupertus'

export default function Layout({ children, apps }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#ebebeb] dark:bg-neutral-950">
      <Head>
        <link rel="icon" href="/favicon.ico" />
        <meta
          name="description"
          content="Joe Rupertus"
        />
        <meta
          property="og:image"
          content={`https://og-image.now.sh/${encodeURI(
            siteTitle
          )}.png?theme=light&md=0&fontSize=75px&images=https%3A%2F%2Fassets.vercel.com%2Fimage%2Fupload%2Ffront%2Fassets%2Fdesign%2Fnextjs-black-logo.svg`}
        />
        <meta name="og:title" content={siteTitle} />
        <meta name="twitter:card" content="summary_large_image"/>
      </Head>
      
      <HeaderHome />
      
      <main className="flex-grow">{children}</main>

      <Footer apps={apps}/>

    </div>
  )
}