import { useState, useRef, memo } from 'react';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import LandingPageContent from './components/LandingPageContent';
import ScrollToTopButton from './components/ScrollToTopButton';

const sectionDetails = [
    { id: 'hero', label: '소개' },
    { id: 'features', label: '주요 기능' },
    { id: 'how-to', label: '사용 방법' },
    { id: 'testimonials', label: '사용자 후기' },
    { id: 'cta-section', label: '시작하기' },
];

const SideNav = memo(({ activeSection, theme }: { activeSection: string, theme: 'light' | 'dark' }) => {
    const isLight = theme === 'light';

    const tooltipBg = isLight ? 'bg-gray-900' : 'bg-white';
    const tooltipText = isLight ? 'text-white' : 'text-gray-900';
    
    const activeDotBg = 'bg-blue-500 scale-150';
    const inactiveDotBg = isLight 
        ? 'bg-white/50 hover:bg-white' 
        : 'bg-gray-800/50 hover:bg-gray-800';
    const shadow = isLight ? '[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.5))]' : '[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))]';

    return (
      <nav className="fixed top-1/2 left-8 transform -translate-y-1/2 z-20">
        <ul className="space-y-4">
          {sectionDetails.map(({ id, label }) => (
            <li key={id} className="group relative flex justify-start">
              <span className={`absolute left-full top-1/2 -translate-y-1/2 ml-4 px-2 py-1 rounded-md ${tooltipBg} ${tooltipText} text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none`}>
                {label}
              </span>
              <a
                href={`#${id}`}
                className={`block w-3 h-3 rounded-full transition-all duration-300 ${
                  activeSection === id || (id === 'how-to' && activeSection.startsWith('how-to'))
                    ? activeDotBg
                    : inactiveDotBg
                } ${shadow}`}
                aria-label={`'${label}' 섹션으로 이동`}
              />
            </li>
          ))}
        </ul>
      </nav>
    );
});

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

  const isDarkSection = activeSection === 'hero' || activeSection === 'cta-section';
  const theme = isDarkSection ? 'dark' : 'light';

  return (
    <div className="bg-white h-screen flex flex-col">
      <Header theme={theme === 'dark' ? 'dark' : 'light'} />
      <SideNav activeSection={activeSection} theme={theme === 'dark' ? 'light' : 'dark'} />
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-scroll snap-y snap-mandatory"
      >
        <LandingPageContent onSectionChange={setActiveSection} />
        <Footer />
      </main>
      <ScrollToTopButton isVisible={showTopButton} onClick={scrollToTop} />
    </div>
  );
};

export default LandingPage;
