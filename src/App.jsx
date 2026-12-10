import { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './auth/AuthContext';
import { VenueProvider } from './context/VenueContext';
import RoleRoute from './auth/RoleRoute';
import ScrollProgress from './components/ScrollProgress';
import Header from './components/Header';
import Hero from './components/Hero';
import FeaturedMahals from './components/FeaturedMahals';
import Categories from './components/Categories';
import WhyChooseUs from './components/WhyChooseUs';
import Venues from './components/Venues';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import ExplorePage from './components/ExplorePage';
import MahalDetailsPage from './components/MahalDetailsPage';
import BookingReviewPage from './components/BookingReviewPage';
import LoginPage from './components/auth/LoginPage';
import SignupPage from './components/auth/SignupPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import ResetPasswordPage from './components/auth/ResetPasswordPage';
import CustomerDashboard from './components/customer/CustomerDashboard';
import OwnerDashboard from './components/owner/OwnerDashboard';
import ErrorBoundary from './components/ErrorBoundary';
import BrandLoader from './components/BrandLoader';
import OnboardingCarousel from './components/OnboardingCarousel';

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [portalMode, setPortalMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('portal') || '';
  });

  const [isInitialLoaderActive, setIsInitialLoaderActive] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    try {
      const isCompleted = localStorage.getItem('mm_onboarding_completed') === 'true';
      if (!isCompleted) {
        setShowOnboarding(true);
      }
    } catch {
      setShowOnboarding(true);
    }
  }, []);

  const handleLoaderFinished = () => {
    setIsInitialLoaderActive(false);
  };

  const handleExploreFromOnboarding = () => {
    if (window.location.pathname !== '/explore') {
      window.history.pushState({}, '', '/explore');
      window.dispatchEvent(new Event('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
      const params = new URLSearchParams(window.location.search);
      setPortalMode(params.get('portal') || '');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isOwnerRoute =
    portalMode === 'owner' ||
    currentPath.startsWith('/owner') ||
    currentPath.startsWith('/partner') ||
    currentPath.startsWith('/dashboard') ||
    currentPath.startsWith('/admin');

  const isLoginRoute = currentPath.startsWith('/login');
  const isSignupRoute = currentPath.startsWith('/signup');
  const isForgotPasswordRoute = currentPath.startsWith('/forgot-password');
  const isResetPasswordRoute = currentPath.startsWith('/reset-password');
  const isCustomerDashboardRoute = currentPath.startsWith('/customer');
  const isBookingReviewRoute = currentPath.startsWith('/booking-review') || currentPath.includes('/review');
  const isExploreRoute = currentPath.startsWith('/explore');
  const isMahalDetailsRoute = currentPath.startsWith('/mahal') && !isBookingReviewRoute;

  const isAuthPage = isLoginRoute || isSignupRoute || isForgotPasswordRoute || isResetPasswordRoute;

  const locationSlug = isExploreRoute ? currentPath.replace('/explore/', '').replace('/explore', '') || 'all' : 'all';
  const mahalSlug = isMahalDetailsRoute
    ? currentPath.replace('/mahal/', '').replace('/mahal', '') || 'meenakshi-grand'
    : isBookingReviewRoute
      ? currentPath.replace('/mahal/', '').replace('/review', '').replace('/booking-review', '').replace('/', '') || 'meenakshi-grand'
      : 'meenakshi-grand';

  return (
    <LanguageProvider>
      <AuthProvider>
        <VenueProvider>
          <BrandLoader loading={isInitialLoaderActive} onFinished={handleLoaderFinished} />

          {!isOwnerRoute && !isAuthPage && !isCustomerDashboardRoute && (
            <OnboardingCarousel
              isOpen={!isInitialLoaderActive && showOnboarding}
              onClose={() => setShowOnboarding(false)}
              onExplore={handleExploreFromOnboarding}
            />
          )}

          {isOwnerRoute ? (
            <ErrorBoundary key="owner-dashboard">
              <RoleRoute allowedRoles={['mahal_owner', 'admin']}>
                <OwnerDashboard />
              </RoleRoute>
            </ErrorBoundary>
          ) : isAuthPage ? (
            <ErrorBoundary key={currentPath}>
              {isLoginRoute ? (
                <LoginPage />
              ) : isSignupRoute ? (
                <SignupPage />
              ) : isForgotPasswordRoute ? (
                <ForgotPasswordPage />
              ) : (
                <ResetPasswordPage />
              )}
            </ErrorBoundary>
          ) : (
            <>
              <ScrollProgress />
              <Header />

              <main style={{ minHeight: '80vh' }}>
                <ErrorBoundary key={currentPath}>
                  {isCustomerDashboardRoute ? (
                    <RoleRoute allowedRoles={['customer', 'admin']}>
                      <CustomerDashboard />
                    </RoleRoute>
                  ) : isBookingReviewRoute ? (
                    <BookingReviewPage slug={mahalSlug} />
                  ) : isMahalDetailsRoute ? (
                    <MahalDetailsPage slug={mahalSlug} />
                  ) : isExploreRoute ? (
                    <ExplorePage initialLocationSlug={locationSlug} />
                  ) : (
                    <>
                      <Hero />
                      <FeaturedMahals />
                      <Venues />
                      <WhyChooseUs />
                      <Categories />
                      <Testimonials />
                    </>
                  )}
                </ErrorBoundary>
              </main>

              <Footer hideNewsletter={isCustomerDashboardRoute || isExploreRoute || isMahalDetailsRoute || isBookingReviewRoute} />
              <BackToTop />
            </>
          )}
        </VenueProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
