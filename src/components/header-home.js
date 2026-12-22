import { useState, useEffect } from 'react';
import ThemeToggle from './theme-toggle';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useActiveSection } from '../context/ActiveSectionContext';

export default function HeaderHome() {
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const isHomePage = router.pathname === '/';
  const isResearchPage = router.pathname === '/research/[id]';
  const isExperiencePage = router.pathname === '/experience/[id]';
  const { activeSection } = isHomePage ? useActiveSection() : { activeSection: null };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > (isHomePage ? 100 : 20));
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  // Handle hash navigation with offset
  useEffect(() => {
    if (isHomePage && window.location.hash) {
      const sectionId = window.location.hash.substring(1);
      const element = document.getElementById(sectionId);
      if (element) {
        const headerOffset = 60;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'auto'
        });
      }
    }
  }, [isHomePage]);

  const scrollToSection = (sectionId) => {
    if (!isHomePage) {
      // First navigate to home page
      router.push('/');
      
      // Create a handler function that we can reference for cleanup
      const handleRouteChange = () => {
        // Small delay to ensure the page has rendered
        setTimeout(() => {
          const section = document.getElementById(sectionId);
          if (section) {
            const headerOffset = 60;
            const elementPosition = section.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }, 100);

        // Remove this listener after it's been used
        router.events.off('routeChangeComplete', handleRouteChange);
      };

      // Add the event listener
      router.events.on('routeChangeComplete', handleRouteChange);
      return;
    }

    // If we're already on the home page, just scroll
    const section = document.getElementById(sectionId);
    if (section) {
      const headerOffset = 60;
      const elementPosition = section.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const getButtonClasses = (sectionId) => {
    return "font-literata font-bold text-neutral-900 dark:text-neutral-100 relative";
  };

  const getUnderlineClasses = (sectionId) => {
    const baseClasses = "absolute -bottom-1 left-0 w-full h-0.5 rounded-full transform scale-x-0 transition-transform duration-300 bg-current";
    const shouldShowUnderline = (isHomePage && activeSection === sectionId) ||
                                 (isResearchPage && sectionId === 'research') ||
                                 (isExperiencePage && sectionId === 'experience');
    return `${baseClasses} ${shouldShowUnderline ? 'scale-x-100' : ''}`;
  };

  return (
    <>
      <header className={`relative md:fixed top-0 left-0 right-0 z-50 ${
        isScrolled ? 'md:bg-[#ebebeb] md:dark:bg-neutral-950' : ''
      }`}>
        <div className="max-w-5xl mx-auto px-3 md:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Name */}
            <div className={`hidden md:block w-40 ${isHomePage && !isScrolled ? 'invisible' : ''}`}>
              <Link href="/">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    if (isHomePage) {
                      window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                      });
                    } else {
                      router.push('/');
                    }
                  }}
                  className="text-xl font-literata font-bold text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-all duration-200 transform whitespace-nowrap relative"
                >
                  Joe Rupertus
                  <div className={`absolute -bottom-1 left-0 w-full h-0.5 bg-current rounded-full transform transition-transform duration-300 ${isHomePage && !activeSection ? 'scale-x-100' : 'scale-x-0'}`}></div>
                </button>
              </Link>
            </div>

            {/* Navigation Links */}
            <nav className="hidden lg:flex items-center justify-center flex-1">
              <div className="flex space-x-8">
                <button
                  onClick={() => scrollToSection('research')}
                  className={getButtonClasses('research')}
                >
                  Research
                  <div className={getUnderlineClasses('research')} />
                </button>
                <button
                  onClick={() => scrollToSection('videos')}
                  className={getButtonClasses('videos')}
                >
                  Videos
                  <div className={getUnderlineClasses('videos')} />
                </button>
                <button
                  onClick={() => scrollToSection('about')}
                  className={getButtonClasses('about')}
                >
                  About
                  <div className={getUnderlineClasses('about')} />
                </button>
                <button
                  onClick={() => scrollToSection('apps')}
                  className={getButtonClasses('apps')}
                >
                  Apps
                  <div className={getUnderlineClasses('apps')} />
                </button>
              </div>
            </nav>

            {/* Theme Toggle */}
            <div className="w-full md:w-auto lg:w-40 flex justify-between md:justify-end lg:justify-end">
              {/* Mobile Home Button */}
              <Link href="/" className="md:hidden p-2">
                <button
                  onClick={() => {
                    if (isHomePage) {
                      window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                      });
                    } else {
                      router.push('/');
                    }
                  }}
                  className="text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200 mt-1.5"
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-5 w-5" 
                    viewBox="0 0 24 24" 
                    fill="currentColor"
                  >
                    <path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" />
                  </svg>
                </button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>
    </>
  );
} 