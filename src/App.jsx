import { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import ScrollProgress from './components/ScrollProgress';
import Header from './components/Header';
import Hero from './components/Hero';
import FeaturedMahals from './components/FeaturedMahals';
import Categories from './components/Categories';
import WhyChooseUs from './components/WhyChooseUs';
import Venues from './components/Venues';
import Testimonials from './components/Testimonials';
import CTABanner from './components/CTABanner';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import ExplorePage from './components/ExplorePage';

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentPath(window.location.pathname);
        setIsTransitioning(false);
      }, 250);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isExploreRoute = currentPath.startsWith('/explore');
  const locationSlug = isExploreRoute ? currentPath.replace('/explore/', '').replace('/explore', '') || 'all' : 'all';

  return (
    <LanguageProvider>
      <ScrollProgress />
      <Header />

      <main
        style={{
          opacity: isTransitioning ? 0 : 1,
          transition: 'opacity 350ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {isExploreRoute ? (
          <ExplorePage initialLocationSlug={locationSlug} />
        ) : (
          <>
            <Hero />
            <FeaturedMahals />
            <Categories />
            <WhyChooseUs />
            <Venues />
            <Testimonials />
            <CTABanner />
          </>
        )}
      </main>

      <Footer hideNewsletter={isExploreRoute} />
      <BackToTop />
    </LanguageProvider>
  );
}

