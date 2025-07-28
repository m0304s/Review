// src/pages/LandingPage.tsx
import { useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import HowToSection from '@/components/landing/HowToSection';
import CtaSection from '@/components/landing/CtaSection';
import { howToSectionsData } from '@/data/landingPageData';

const LandingPage = () => {
  const navigate = useNavigate();

  const handleNavigateToInterview = () => {
    navigate('/interview');
  };

  return (
    <div className="bg-white">
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-6 space-y-20">
            {howToSectionsData.map((section, index) => (
              <HowToSection key={index} {...section} />
            ))}
          </div>
        </section>
        <CtaSection onStartClick={handleNavigateToInterview} />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
