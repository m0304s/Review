// src/components/landing/LandingPageContent.tsx
import { useState, useRef, useCallback, memo, forwardRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import { Pagination, Autoplay, EffectFade, Navigation } from 'swiper/modules';
import { useInView } from 'react-intersection-observer';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

import { featuresData, howToSectionsData, testimonialsData } from '../../data/landingPageData';
import Modal from '../../ui/Modal'; // Modal 컴포넌트 임포트

// --- 타입 정의 ---
type Feature = typeof featuresData[0];

// --- 데이터 및 설정 ---

const heroSlidesData = [
  {
    title: 'AI 면접, 합격의 지름길',
    subtitle: 'AI 기반 개인 맞춤형 코칭으로 완벽한 면접 준비',
    imageUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=2069&auto=format&fit=crop',
  },
  {
    title: '실전처럼 연습하고, 전문가처럼 분석받으세요',
    subtitle: '실시간 표정, 목소리, 제스처 분석으로 개선점을 찾아보세요',
    imageUrl: 'https://images.unsplash.com/photo-1556742212-5b321f3c261b?q=80&w=2070&auto=format&fit=crop',
  },
  {
    title: '당신의 잠재력을 깨우는 시간',
    subtitle: '체계적인 질문과 답변 관리로 면접 자신감을 높여보세요',
    imageUrl: 'https://images.unsplash.com/photo-1573496130407-57329f01f769?q=80&w=2069&auto=format&fit=crop',
  },
];

const sectionDetails = [
    { id: 'hero', label: '소개' },
    { id: 'features', label: '주요 기능' },
    { id: 'how-to', label: '사용 방법' },
    { id: 'testimonials', label: '사용자 후기' },
    { id: 'cta-section', label: '시작하기' },
];

const fadeInUp = {
  initial: { y: 60, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { duration: 0.6 } },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.2 } },
};

const interviewTags = ['#기술면접', '#인성면접', '#신입', '#경력', '#외국계', '#IT/개발'];

// --- 유틸리티 컴포넌트 ---

const UsersIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0010 9c-1.55 0-2.95.7-3.93 1.67a6.97 6.97 0 00-1.5 4.33c0 .34.024.673.07 1h9.72zM12 14a5 5 0 01-10 0v-1c0-2.21 1.79-4 4-4h2c2.21 0 4 1.79 4 4v1z" />
    </svg>
);

const ScrollDownIndicator = () => (
  <button
    aria-label="다음 섹션으로 스크롤"
    className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 p-2"
    onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
  >
    <motion.div
      animate={{ y: [0, 10, 0] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg className="w-8 h-8 text-white opacity-70 hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </motion.div>
  </button>
);

const SideNav = memo(({ activeSection }: { activeSection: string }) => {
    return (
      <nav className="fixed top-1/2 left-8 transform -translate-y-1/2 z-20">
        <ul className="space-y-4">
          {sectionDetails.map(({ id, label }) => (
            <li key={id} className="group relative flex justify-start">
              <span className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-2 py-1 rounded-md bg-gray-900 text-white text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
                {label}
              </span>
              <a
                href={`#${id}`}
                className={`block w-3 h-3 rounded-full transition-all duration-300 ${
                  activeSection === id || (id === 'how-to' && activeSection.startsWith('how-to'))
                    ? 'bg-blue-500 scale-150'
                    : 'bg-white/50 hover:bg-white'
                } [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.5))]`}
                aria-label={`'${label}' 섹션으로 이동`}
              />
            </li>
          ))}
        </ul>
      </nav>
    );
});


// --- 섹션 컴포넌트 ---

const HeroSection = memo(forwardRef<HTMLElement>((_, ref) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const handleStartClick = useCallback(() => {
    document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleLearnMoreClick = useCallback(() => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const textAnimation = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.5 },
  };

  return (
    <section ref={ref} id="hero" className="relative h-screen w-full snap-start">
      <Swiper
        modules={[Pagination, Autoplay, EffectFade, Navigation]}
        onSwiper={(swiper) => { swiperRef.current = swiper; }}
        spaceBetween={0}
        slidesPerView={1}
        pagination={{ clickable: true }}
        loop={true}
        autoplay={{ delay: 7000, disableOnInteraction: false }}
        effect="fade"
        navigation={{ nextEl: '.hero-button-next', prevEl: '.hero-button-prev' }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="h-full w-full"
      >
        {heroSlidesData.map((slide, index) => (
          <SwiperSlide key={index}>
            <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url('${slide.imageUrl}')` }} />
            <div className="absolute inset-0 bg-black opacity-50"></div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="absolute inset-0 z-10 flex items-center justify-center text-center text-white">
        <div className="max-w-4xl mx-auto px-6 flex flex-col items-center">
          <div className="h-48 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.h1 key={`title-${activeIndex}`} {...textAnimation} className="text-5xl md:text-6xl font-bold mb-4">
                {heroSlidesData[activeIndex].title}
              </motion.h1>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.p key={`subtitle-${activeIndex}`} {...textAnimation} transition={{ ...textAnimation.transition, delay: 0.1 }} className="text-lg md:text-xl">
                {heroSlidesData[activeIndex].subtitle}
              </motion.p>
            </AnimatePresence>
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="flex justify-center space-x-4 mt-8">
            <button onClick={handleStartClick} className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-blue-700 transition-all duration-300 transform hover:scale-105">
              바로 시작하기
            </button>
            <button onClick={handleLearnMoreClick} className="border border-white bg-white/20 text-white px-6 py-3 rounded-md font-semibold hover:bg-white hover:text-gray-900 transition-all duration-300 transform hover:scale-105">
              자세히 보기
            </button>
          </motion.div>
        </div>
      </div>

      <div className="hero-button-prev swiper-button-prev absolute top-1/2 left-4 z-20 -translate-y-1/2 opacity-70 hover:opacity-100 transition-all duration-200 ease-in-out hover:scale-110" aria-label="Previous slide" />
      <div className="hero-button-next swiper-button-next absolute top-1/2 right-4 z-20 -translate-y-1/2 opacity-70 hover:opacity-100 transition-all duration-200 ease-in-out hover:scale-110" aria-label="Next slide" />
      <ScrollDownIndicator />
    </section>
  );
}));

const FeaturesSection = memo(forwardRef<HTMLElement>((_, ref) => {
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);

  useEffect(() => {
    const body = document.body;
    if (selectedFeature) {
      body.style.overflow = 'hidden';
    } else {
      body.style.overflow = 'auto';
    }
    return () => {
      body.style.overflow = 'auto';
    };
  }, [selectedFeature]);

  return (
    <>
      <motion.section ref={ref} id="features" className="h-screen bg-gray-50 snap-start flex items-center" initial="initial" whileInView="animate" viewport={{ once: true, amount: 0.5 }} variants={stagger}>
        <div className="max-w-6xl mx-auto px-6 text-center">
          <motion.p variants={fadeInUp} className="text-blue-600 font-semibold mb-2">맞춤형 면접 유형</motion.p>
          <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-12">어떤 면접이든 Re:View와 함께</motion.h2>
          <motion.div variants={fadeInUp} className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {featuresData.map((feature) => (
              <motion.button
                variants={fadeInUp}
                key={feature.title}
                onClick={() => setSelectedFeature(feature)}
                className="group bg-white p-6 rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-2 border-2 border-transparent hover:border-blue-500 text-left"
              >
                <div className="overflow-hidden rounded-lg mb-6">
                  <img
                    src={feature.imgSrc}
                    alt={feature.alt}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-2xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </motion.section>

      <Modal isOpen={!!selectedFeature} onClose={() => setSelectedFeature(null)} size="3xl">
        {selectedFeature && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="md:col-span-1">
              <img src={selectedFeature.imgSrc} alt={selectedFeature.alt} className="w-full h-96 object-cover rounded-lg shadow-md" />
            </div>
            <div className="md:col-span-1 flex flex-col">
              <h2 className="text-3xl font-bold mb-3 text-gray-900">{selectedFeature.modalContent.title}</h2>
              <div className="space-y-3 text-gray-600 leading-relaxed">
                {selectedFeature.modalContent.details.map((detail, index) => (
                  <p key={index}>{detail}</p>
                ))}
              </div>
              <div className="mt-auto pt-6">
                <button onClick={() => setSelectedFeature(null)} className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors w-full font-semibold">
                  닫기
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}));

interface HowToSectionProps {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition?: 'left' | 'right';
}

const HowToSection = memo(({ title, subtitle, description, imageUrl, imageAlt, imagePosition = 'right' }: HowToSectionProps) => {
  const isImageRight = imagePosition === 'right';
  return (
    <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center max-w-7xl mx-auto px-6" initial="initial" whileInView="animate" viewport={{ once: true, amount: 0.5 }} variants={stagger}>
      <motion.div variants={fadeInUp} className={isImageRight ? 'md:order-1' : 'md:order-2'}>
        <p className="text-blue-600 font-semibold text-lg">{subtitle}</p>
        <h2 className="text-5xl font-bold text-gray-900 my-4">{title}</h2>
        <p className="text-gray-600 leading-relaxed text-lg">{description}</p>
      </motion.div>
      <motion.div variants={fadeInUp} className={isImageRight ? 'md:order-2' : 'md:order-1'}>
        <img src={imageUrl} alt={imageAlt} className="w-full h-auto rounded-lg shadow-xl" />
      </motion.div>
    </motion.div>
  );
});

const TestimonialsSection = memo(forwardRef<HTMLElement>((_, ref) => {
  return (
    <section ref={ref} id="testimonials" className="h-screen bg-gray-50 snap-start flex items-center">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <p className="text-blue-600 font-semibold mb-2">사용자 후기</p>
        <h2 className="text-4xl font-bold text-gray-900 mb-12">Re:View를 경험한 사람들</h2>
        <div className="relative">
          <Swiper
            modules={[Navigation]}
            spaceBetween={30}
            slidesPerView={1}
            navigation={{ nextEl: '.testimonials-button-next', prevEl: '.testimonials-button-prev' }}
            breakpoints={{ 768: { slidesPerView: 2, spaceBetween: 30 }, 1024: { slidesPerView: 3, spaceBetween: 40 } }}
            className="!pb-12"
          >
            {testimonialsData.map((testimonial, index) => (
              <SwiperSlide key={index} className="pb-4">
                <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center text-center h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                  <img
                    src={testimonial.avatar}
                    alt={`${testimonial.author}님의 프로필 사진`}
                    className="w-20 h-20 rounded-full mb-4 border-4 border-blue-100"
                  />
                  <p className="text-gray-600 italic mb-6 flex-grow">"{testimonial.quote}"</p>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{testimonial.author}</h3>
                    <p className="text-sm text-gray-500">{testimonial.title}</p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="testimonials-button-prev swiper-button-prev after:!text-xl !left-0" />
          <div className="testimonials-button-next swiper-button-next after:!text-xl !right-0" />
        </div>
      </div>
    </section>
  );
}));

interface CtaSectionProps {
  onStartClick: () => void;
}

const CtaSection = memo(forwardRef<HTMLElement, CtaSectionProps>(({ onStartClick }, ref) => {
    const [userCount, setUserCount] = useState(123);

    useEffect(() => {
        const interval = setInterval(() => {
            setUserCount(prevCount => prevCount + Math.floor(Math.random() * 3) - 1);
        }, 2500);
        return () => clearInterval(interval);
    }, []);

    const CameraIcon = () => (
        <div className="flex flex-col items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white/80">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
            </svg>
            <span className="text-sm text-white/80">자세/표정 분석</span>
        </div>
    );

    const MicrophoneIcon = () => (
        <div className="flex flex-col items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white/80">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 016 0v8.25a3 3 0 01-3 3z" />
            </svg>
            <span className="text-sm text-white/80">목소리/발음 분석</span>
        </div>
    );

    const ChartBarIcon = () => (
        <div className="flex flex-col items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white/80">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
            <span className="text-sm text-white/80">답변 내용 분석</span>
        </div>
    );

  return (
    <section
      ref={ref}
      id="cta-section"
      className="h-screen bg-gradient-to-br from-blue-700 to-indigo-800 snap-start flex items-center justify-center p-4"
    >
      <motion.div
        className="w-full max-w-4xl mx-auto"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, amount: 0.8 }}
        variants={stagger}
      >
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-xl p-10 md:p-16 text-center">
          <motion.div variants={fadeInUp} className="mb-6 text-blue-200 font-semibold flex items-center justify-center">
            <UsersIcon />
            <span>현재 {userCount}명이 면접을 준비하고 있어요</span>
          </motion.div>
          <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-bold text-white mb-4">
            AI 면접 서비스를 지금 바로 만나보세요
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            성공적인 면접을 위한 완벽한 솔루션을 제공합니다. 자신감을 갖고 면접에 임하세요.
          </motion.p>
          <motion.div variants={fadeInUp} className="flex justify-center gap-8 md:gap-16 my-10">
            <CameraIcon />
            <MicrophoneIcon />
            <ChartBarIcon />
          </motion.div>
          <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-2 my-8">
            {interviewTags.map(tag => (
                <span key={tag} className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {tag}
                </span>
            ))}
          </motion.div>
          <motion.div variants={fadeInUp}>
            <button
              onClick={onStartClick}
              className="bg-white text-blue-600 px-8 py-4 rounded-md text-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105"
            >
              AI 면접 시작하기
            </button>
          </motion.div>
          <motion.p variants={fadeInUp} className="mt-4 text-sm text-blue-200/80">
            회원가입 없이 바로 체험 가능
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
}));

// --- 메인 컴포넌트 ---

const LandingPageContent = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('hero');

  const handleStartInterview = useCallback(() => {
    navigate('/interview');
  }, [navigate]);

  const options = { threshold: 0.5 };
  const { ref: heroRef, inView: heroInView } = useInView(options);
  const { ref: featuresRef, inView: featuresInView } = useInView(options);
  const { ref: howto0Ref, inView: howto0InView } = useInView(options);
  const { ref: howto1Ref, inView: howto1InView } = useInView(options);
  const { ref: howto2Ref, inView: howto2InView } = useInView(options);
  const { ref: testimonialsRef, inView: testimonialsInView } = useInView(options);
  const { ref: ctaRef, inView: ctaInView } = useInView(options);

  useEffect(() => {
    const sections = [
      { id: 'hero', inView: heroInView },
      { id: 'features', inView: featuresInView },
      { id: 'how-to-0', inView: howto0InView },
      { id: 'how-to-1', inView: howto1InView },
      { id: 'how-to-2', inView: howto2InView },
      { id: 'testimonials', inView: testimonialsInView },
      { id: 'cta-section', inView: ctaInView },
    ];

    const currentSection = sections.find(section => section.inView);
    if (currentSection) {
      setActiveSection(currentSection.id);
    }
  }, [heroInView, featuresInView, howto0InView, howto1InView, howto2InView, testimonialsInView, ctaInView]);

  const howToRefs = [howto0Ref, howto1Ref, howto2Ref];

  return (
    <>
      {activeSection !== 'hero' && activeSection !== 'cta-section' && <SideNav activeSection={activeSection} />}
      <HeroSection ref={heroRef} />
      <FeaturesSection ref={featuresRef} />
      <div id="how-to">
        {howToSectionsData.map((data, index) => (
          <section
            ref={howToRefs[index]}
            key={index}
            id={`how-to-${index}`}
            className={`h-screen snap-start flex items-center justify-center ${index % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
          >
            <HowToSection {...data} imagePosition={index % 2 === 0 ? 'right' : 'left'} />
          </section>
        ))}
      </div>
      <TestimonialsSection ref={testimonialsRef} />
      <CtaSection ref={ctaRef} onStartClick={handleStartInterview} />
    </>
  );
};

export default LandingPageContent;
