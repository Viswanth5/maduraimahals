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
import MahalDetailsPage from './components/MahalDetailsPage';
import BookingReviewPage from './components/BookingReviewPage';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isBookingReviewRoute = currentPath.startsWith('/booking-review') || currentPath.includes('/review');
  const isExploreRoute = currentPath.startsWith('/explore');
  const isMahalDetailsRoute = currentPath.startsWith('/mahal') && !isBookingReviewRoute;

  const locationSlug = isExploreRoute ? currentPath.replace('/explore/', '').replace('/explore', '') || 'all' : 'all';
  const mahalSlug = isMahalDetailsRoute
    ? currentPath.replace('/mahal/', '').replace('/mahal', '') || 'meenakshi-grand'
    : isBookingReviewRoute
      ? currentPath.replace('/mahal/', '').replace('/review', '').replace('/booking-review', '').replace('/', '') || 'meenakshi-grand'
      : 'meenakshi-grand';

  return (
    <LanguageProvider>
      <ScrollProgress />
      <Header />

      <main style={{ minHeight: '80vh' }}>
        <ErrorBoundary key={currentPath}>
          {isBookingReviewRoute ? (
            <BookingReviewPage slug={mahalSlug} />
          ) : isMahalDetailsRoute ? (
            <MahalDetailsPage slug={mahalSlug} />
          ) : isExploreRoute ? (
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
        </ErrorBoundary>
      </main>

      <Footer hideNewsletter={isExploreRoute || isMahalDetailsRoute || isBookingReviewRoute} />
      <BackToTop />
    </LanguageProvider>
  );
}
