import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/shared/store/authStore';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel, Keyboard, Parallax } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';

import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import SideNav from '@/pages/Landing/components/SideNav';
import HeroSection from '@/pages/Landing/components/sections/HeroSection';
import FeaturesSection from '@/pages/Landing/components/sections/FeaturesSection';
import HowToSection from '@/pages/Landing/components/sections/HowToSection';
import TestimonialsSection from '@/pages/Landing/components/sections/TestimonialsSection';
import CtaSection from '@/pages/Landing/components/sections/CtaSection';
import ScrollToTopButton from '@/pages/Landing/components/ScrollToTopButton';

import { howToSectionsData } from '@/pages/Landing/landingPageData';

import 'swiper/css';
import 'swiper/css/parallax';

const LandingPageSwiper = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const [activeSection, setActiveSection] = useState('hero');
  const [showTopButton, setShowTopButton] = useState(false);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const sectionMap = [
    'hero',
    'features',
    'how-to-0',
    'how-to-1', 
    'how-to-2',
    'testimonials',
    'cta-section'
  ];

  const handleStartInterview = useCallback(() => {
    if (!isLoggedIn) {
      navigate('/auth/login');
    } else {
      navigate('/interview');
    }
  }, [navigate, isLoggedIn]);

  const scrollToTop = useCallback(() => {
    swiperRef.current?.slideTo(0);
  }, []);

  const handleSlideChange = useCallback((swiper: SwiperInstance) => {
    const currentSection = sectionMap[swiper.activeIndex];
    setActiveSection(currentSection);
    setShowTopButton(swiper.activeIndex > 0);
  }, []);

  // SideNav 클릭 시 해당 슬라이드로 이동
  useEffect(() => {
    const handleNavClick = (e: CustomEvent) => {
      const targetSection = e.detail;
      const slideIndex = sectionMap.indexOf(targetSection);
      if (slideIndex !== -1 && swiperRef.current) {
        swiperRef.current.slideTo(slideIndex);
      }
    };

    window.addEventListener('navigateToSection' as any, handleNavClick as any);
    return () => {
      window.removeEventListener('navigateToSection' as any, handleNavClick as any);
    };
  }, []);



  return (
    <div className="bg-white h-screen flex flex-col relative">
      <Header onLogoClick={scrollToTop} activeSection={activeSection} />
      
      <Swiper
        onSwiper={(swiper) => { swiperRef.current = swiper; }}
        direction="vertical"
        slidesPerView={1}
        spaceBetween={0}
        mousewheel={{
          sensitivity: 1,
          releaseOnEdges: false,
          forceToAxis: true,
          thresholdDelta: 70,
          thresholdTime: 1000,
        }}
        keyboard={{
          enabled: true,
          onlyInViewport: true,
        }}
        speed={800}
        parallax={true}
        modules={[Mousewheel, Keyboard, Parallax]}
        onSlideChange={handleSlideChange}
        className="flex-1 w-full"
        threshold={20}
        resistance={true}
        resistanceRatio={0.85}
      >
        <SwiperSlide>
          <HeroSection />
        </SwiperSlide>
        
        <SwiperSlide>
          <FeaturesSection />
        </SwiperSlide>
        
        {howToSectionsData.map((data, index) => (
          <SwiperSlide key={index}>
            <section
              id={`how-to-${index}`}
              className={`h-screen flex items-center justify-center ${index % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
            >
              <HowToSection {...data} imagePosition={index % 2 === 0 ? 'right' : 'left'} />
            </section>
          </SwiperSlide>
        ))}
        
        <SwiperSlide>
          <TestimonialsSection />
        </SwiperSlide>
        
        <SwiperSlide>
          <CtaSection onStartClick={handleStartInterview} includeFooter={true} />
        </SwiperSlide>
      </Swiper>

      {activeSection !== 'hero' && activeSection !== 'cta-section' && (
        <SideNav activeSection={activeSection} />
      )}
      
      <ScrollToTopButton isVisible={showTopButton} onClick={scrollToTop} />
    </div>
  );
};

export default LandingPageSwiper;