import Link from 'next/link';
import Links from './links';

export default function Footer({ apps, app }) {
  if (!app) {
    return (
      <footer className="w-full max-w-5xl mx-auto px-5 md:px-8 py-8 flex flex-col md:flex-row md:justify-between gap-4 font-literata text-sm text-neutral-900 dark:text-neutral-100">
        <Links />
        <p>© 2026 Joseph Rupertus</p>
      </footer>
    );
  }

  return (
    <div className="relative">
      <footer className="relative flex flex-col lg:flex-row items-center px-4 py-4">
        <div className="container mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            {/* Profile Image and Socials */}
            <div className="flex flex-col lg:flex-row items-center gap-4 z-10 mb-4 lg:mb-0">
              <div className="hidden md:block">
                <Link href={'/'}>
                  <img
                    className={`h-12 w-12 rounded-full border-4 border-gray-600`}
                    src="/images/home/profile.jpg"
                    alt="Profile Image"
                  />
                </Link>
              </div>
            </div>

            {/* Centered Text */}
            <div className="relative lg:absolute inset-x-0 text-center z-0">
              <div className="inline-block pb-8 md:pb-0">
                <p className={`text-[10px] md:text-sm text-gray-400`}>
                  Copyright © 2026 Joseph Rupertus
                </p>
                {app && (
                  <Link href={`/${app.string}/privacy`}>
                    <p className={`text-[10px] md:text-sm text-gray-400`}>
                      <u>Privacy Policy</u>
                    </p>
                  </Link>
                )}
              </div>
            </div>

            {/* App Icons */}
            <div className="hidden md:flex space-x-3 mt-4 lg:mt-0 lg:ml-auto z-10">
              {apps.map((app) => (
                <Link key={app.string} href={`/${app.string}/`}>
                  <img
                    className="h-10 w-10 rounded-lg"
                    src={`/images/home/icon-${app.string}.png`}
                    alt={`${app.name} Icon`}
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
