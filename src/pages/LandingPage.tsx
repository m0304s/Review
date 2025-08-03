import { useState, useRef } from 'react';
import Header from '@/layout/Header';
import Footer from '@/layout/Footer';
import LandingPageContent from '@/components/landing/LandingPageContent';
import ScrollToTopButton from '@/ui/ScrollToTopButton';

const LandingPage = () => {
  const mainRef = useRef<HTMLElement>(null);
  const [showTopButton, setShowTopButton] = useState(false);

  const handleScroll = () => {
    if (mainRef.current) {
      // 400px 이상 스크롤되면 버튼을 표시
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
      <Header />
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-scroll snap-y snap-mandatory"
      >
        <LandingPageContent />
        <Footer />
      </main>
      <ScrollToTopButton isVisible={showTopButton} onClick={scrollToTop} />
    </div>
  );
};

export default LandingPage;
