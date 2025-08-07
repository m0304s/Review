import { useState, useRef } from 'react';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import LandingPageContent from '@/pages/Landing/components/LandingPageContent';
import ScrollToTopButton from '@/pages/Landing/components/ScrollToTopButton';

const LandingPage = () => {
  const mainRef = useRef<HTMLElement>(null);
  const [showTopButton, setShowTopButton] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const handleScroll = () => {
    if (mainRef.current) {
      setShowTopButton(mainRef.current.scrollTop > 400);
    }
  };

  const scrollToTop = () => {
    mainRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="bg-white h-screen flex flex-col">
      <Header onLogoClick={scrollToTop} activeSection={activeSection} />
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-scroll"
      >
        <div className="snap-y snap-mandatory">
          <LandingPageContent setActiveSection={setActiveSection} />
        </div>
        <Footer />
      </main>
      <ScrollToTopButton isVisible={showTopButton} onClick={scrollToTop} />
    </div>
  );
};

export default LandingPage;
