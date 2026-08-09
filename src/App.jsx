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

export default function App() {
  return (
    <LanguageProvider>
      <ScrollProgress />
      <Header />
      <Hero />
      <FeaturedMahals />
      <Categories />
      <WhyChooseUs />
      <Venues />
      <Testimonials />
      <CTABanner />
      <Footer />
      <BackToTop />
    </LanguageProvider>
  );
}
