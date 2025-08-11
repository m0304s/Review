import { useState, useRef, useEffect, useCallback } from 'react';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import LandingPageContent from '@/pages/Landing/components/LandingPageContent';
import ScrollToTopButton from '@/pages/Landing/components/ScrollToTopButton';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const LandingPage = () => {
  const mainRef = useRef<HTMLElement>(null);
  const [showTopButton, setShowTopButton] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  // --- 스와이프 스크롤 로직 ---
  const isScrolling = useRef(false);
  const swipeStartY = useRef(0);
  const swipeStartTime = useRef(0);

  const handleSwipeScroll = useCallback((direction: 'up' | 'down') => {
    const mainEl = mainRef.current;
    if (!mainEl || isScrolling.current) return;

    const sections = Array.from(mainEl.querySelectorAll('section'));
    const footer = mainEl.querySelector('footer');
    if (footer) {
      sections.push(footer);
    }
    
    const currentScrollTop = mainEl.scrollTop;

    let nextSectionIndex = -1;

    if (direction === 'down') {
      // 현재 화면 상단에 일부라도 보이는 다음 섹션을 찾음
      const nextSection = sections.find(section => section.offsetTop > currentScrollTop + 10);
      if (nextSection) {
        nextSectionIndex = sections.indexOf(nextSection);
      }
    } else { // 'up'
      // 현재 화면 상단보다 위에 있는 섹션들 중 가장 마지막 섹션을 찾음
      const prevSections = sections.filter(section => section.offsetTop < currentScrollTop - 10);
      if (prevSections.length > 0) {
        nextSectionIndex = sections.indexOf(prevSections[prevSections.length - 1]);
      }
    }

    if (nextSectionIndex !== -1) {
      isScrolling.current = true;
      const targetSection = sections[nextSectionIndex];
      mainEl.scrollTo({
        top: targetSection.offsetTop,
        behavior: 'smooth',
      });

      // 스크롤 애니메이션이 끝날 때까지 대기
      setTimeout(() => {
        isScrolling.current = false;
      }, 800); // scrollTo의 'smooth' 애니메이션 시간과 유사하게 설정
    }
  }, []);


  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const handlePointerDown = (e: PointerEvent) => {
      // Swiper 내부에서의 드래그는 무시
      if ((e.target as HTMLElement).closest('.swiper')) {
        return;
      }
      swipeStartY.current = e.clientY;
      swipeStartTime.current = Date.now();
    };

    const handlePointerUp = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('.swiper') || swipeStartY.current === 0) {
        return;
      }

      const swipeEndY = e.clientY;
      const swipeEndTime = Date.now();

      const deltaY = swipeEndY - swipeStartY.current;
      const deltaTime = swipeEndTime - swipeStartTime.current;

      // 50px 이상, 500ms 이내의 스와이프만 유효한 것으로 간주
      if (Math.abs(deltaY) > 50 && deltaTime < 500) {
        if (deltaY < 0) {
          handleSwipeScroll('down');
        } else {
          handleSwipeScroll('up');
        }
      }
      
      // 상태 초기화
      swipeStartY.current = 0;
      swipeStartTime.current = 0;
    };
    
    mainEl.addEventListener('pointerdown', handlePointerDown);
    mainEl.addEventListener('pointerup', handlePointerUp);

    return () => {
      mainEl.removeEventListener('pointerdown', handlePointerDown);
      mainEl.removeEventListener('pointerup', handlePointerUp);
    };
  }, [handleSwipeScroll]);
  // --- 스와이프 스크롤 로직 끝 ---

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
        className="flex-1 overflow-y-scroll" // snap-y 제거
      >
        <div className="relative"> {/* snap-mandatory 제거 */}
          <LandingPageContent setActiveSection={setActiveSection} />
        </div>
        <Footer />
      </main>
      <ScrollToTopButton isVisible={showTopButton} onClick={scrollToTop} />
    </div>
  );
};

export default LandingPage;