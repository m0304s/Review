// src/components/landing/LandingPageContent.tsx
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import { Pagination, Autoplay, EffectFade, Navigation, Mousewheel } from 'swiper/modules';
// @ts-ignore
import 'swiper/css';
// @ts-ignore
import 'swiper/css/navigation';
// @ts-ignore
import 'swiper/css/pagination';
// @ts-ignore
import 'swiper/css/effect-fade';
import { featuresData, howToSectionsData, testimonialsData } from '../../data/landingPageData';

// HeroSection 슬라이드 데이터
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

// 애니메이션 Variants 정의
const fadeInUp = {
    initial: { y: 60, opacity: 0 },
    animate: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
      },
    },
  };
  
  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

// HeroSection을 커스텀 버튼으로 제어하도록 수정
const HeroSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const handleStartClick = () => {
    document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLearnMoreClick = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  const textAnimation = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.5 },
  };

  return (
    <section className="relative h-screen w-full snap-start">
      {/* 배경 이미지 슬라이더 */}
      <Swiper
        modules={[Pagination, Autoplay, EffectFade, Navigation]}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        spaceBetween={0}
        slidesPerView={1}
        pagination={{ clickable: true }}
        loop={true}
        autoplay={{
          delay: 7000,
          disableOnInteraction: false,
        }}
        effect="fade"
        navigation={{
          nextEl: '.hero-button-next',
          prevEl: '.hero-button-prev',
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="h-full w-full"
      >
        {heroSlidesData.map((slide, index) => (
          <SwiperSlide key={index}>
            <div
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url('${slide.imageUrl}')` }}
            />
            <div className="absolute inset-0 bg-black opacity-50"></div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* 중앙 컨텐츠 */}
      <div className="absolute inset-0 z-10 flex items-center justify-center text-center text-white">
        <div className="max-w-4xl mx-auto px-6 flex flex-col items-center">
          <div className="h-48 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.h1
                key={`title-${activeIndex}`}
                initial={textAnimation.initial}
                animate={textAnimation.animate}
                exit={textAnimation.exit}
                transition={textAnimation.transition}
                className="text-5xl md:text-6xl font-bold mb-4"
              >
                {heroSlidesData[activeIndex].title}
              </motion.h1>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.p
                key={`subtitle-${activeIndex}`}
                initial={textAnimation.initial}
                animate={textAnimation.animate}
                exit={textAnimation.exit}
                transition={{ ...textAnimation.transition, delay: 0.1 }}
                className="text-lg md:text-xl"
              >
                {heroSlidesData[activeIndex].subtitle}
              </motion.p>
            </AnimatePresence>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex justify-center space-x-4 mt-8"
          >
            <button
              onClick={handleStartClick}
              className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-blue-700 transition-all duration-300 transform hover:scale-105"
            >
              바로 시작하기
            </button>
            <button
              onClick={handleLearnMoreClick}
              className="border border-white bg-white/20 text-white px-6 py-3 rounded-md font-semibold hover:bg-white hover:text-gray-900 transition-all duration-300 transform hover:scale-105"
            >
              자세히 보기
            </button>
          </motion.div>
        </div>
      </div>

      {/* 커스텀 네비게이션 버튼 */}
      <div
        className="hero-button-prev swiper-button-prev absolute top-1/2 left-4 z-20 -translate-y-1/2 opacity-70 hover:opacity-100 transition-all duration-200 ease-in-out hover:scale-110"
        aria-label="Previous slide"
      />
      <div
        className="hero-button-next swiper-button-next absolute top-1/2 right-4 z-20 -translate-y-1/2 opacity-70 hover:opacity-100 transition-all duration-200 ease-in-out hover:scale-110"
        aria-label="Next slide"
      />
    </section>
  );
};


// FeaturesSection의 내용을 여기에 통합합니다.
const FeaturesSection = () => {
  return (
    <motion.section 
      id="features" 
      className="h-screen bg-gray-50 snap-start flex items-center"
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.2 }}
      variants={stagger}
    >
      <div className="max-w-6xl mx-auto px-6 text-center">
        <motion.p variants={fadeInUp} className="text-blue-600 font-semibold mb-2">AI 면접 기술</motion.p>
        <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-12">
          Re:View의 특별한 장점
        </motion.h2>
        <motion.div variants={fadeInUp} className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {featuresData.map((feature, index) => (
            <motion.div 
              variants={fadeInUp} 
              key={index} 
              className="bg-white p-6 rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
            >
              <img
                src={feature.imgSrc}
                alt={feature.alt}
                className="w-full h-48 object-cover rounded-lg mb-6"
              />
              <h3 className="text-2xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

// HowToSection의 내용을 여기에 통합합니다.
interface HowToSectionProps {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition?: 'left' | 'right';
}

const HowToSection = ({
  title,
  subtitle,
  description,
  imageUrl,
  imageAlt,
  imagePosition = 'right'
}: HowToSectionProps) => {
  const isImageRight = imagePosition === 'right';

  return (
    <motion.div 
      className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto px-6"
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.5 }}
      variants={fadeInUp}
    >
      <div className={isImageRight ? 'md:order-1' : 'md:order-2'}>
        <p className="text-blue-600 font-semibold">{subtitle}</p>
        <h2 className="text-4xl font-bold text-gray-900 my-4">{title}</h2>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
      <div className={isImageRight ? 'md:order-2' : 'md:order-1'}>
        <img
          src={imageUrl}
          alt={imageAlt}
          className="w-full h-auto rounded-lg shadow-xl"
        />
      </div>
    </motion.div>
  );
};

// TestimonialsSection을 Swiper 캐러셀로 수정
const TestimonialsSection = () => {
  return (
    <motion.section
      id="testimonials"
      className="h-screen bg-gray-50 snap-start flex items-center"
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.2 }}
      variants={stagger}
    >
      <div className="max-w-6xl mx-auto px-6 text-center">
        <motion.p variants={fadeInUp} className="text-blue-600 font-semibold mb-2">
          사용자 후기
        </motion.p>
        <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-12">
          Re:View를 경험한 사람들
        </motion.h2>
        <motion.div variants={fadeInUp} className="relative">
          <Swiper
            modules={[Navigation]}
            spaceBetween={30}
            slidesPerView={1}
            navigation={{
              nextEl: '.testimonials-button-next',
              prevEl: '.testimonials-button-prev',
            }}
            breakpoints={{
              768: {
                slidesPerView: 2,
                spaceBetween: 30,
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 40,
              },
            }}
            className="!pb-12"
          >
            {testimonialsData.map((testimonial, index) => (
              <SwiperSlide key={index}>
                <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center text-center h-full">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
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
        </motion.div>
      </div>
    </motion.section>
  );
};


// CtaSection의 내용을 여기에 통합합니다.
interface CtaSectionProps {
  onStartClick: () => void;
}

const CtaSection = ({ onStartClick }: CtaSectionProps) => {
  return (
    <section id="cta-section" className="h-screen bg-blue-600 snap-start flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold text-white mb-4">
          AI 면접 서비스를 지금 바로 만나보세요
        </h2>
        <p className="text-lg text-blue-100 mb-8">
          성공적인 면접을 위한 완벽한 솔루션을 제공합니다. 자신감을 갖고 면접에 임하세요.
        </p>
        <button
          onClick={onStartClick}
          className="bg-white text-blue-600 px-8 py-4 rounded-md text-lg font-semibold hover:bg-gray-100 transition-colors"
        >
          AI 면접 시작하기
        </button>
      </div>
    </section>
  );
};


// 최종적으로 모든 섹션을 포함하는 LandingPageContent 컴포넌트
const LandingPageContent = () => {
 
  const navigate = useNavigate();

  const handleStartInterview = () => {
    navigate('/interview');
  };

  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <section id="how-to" className="h-screen bg-white snap-start flex flex-col justify-center">
        <Swiper
          modules={[Pagination, Mousewheel]}
          pagination={{ clickable: true }}
          className="w-full h-full"
          loop={true}
          mousewheel={{
            forceToAxis: true,
          }}
        >
          {howToSectionsData.map((data, index) => (
            <SwiperSlide key={index} className="flex items-center">
              <HowToSection {...data} imagePosition={index % 2 === 0 ? 'right' : 'left'} />
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
      <TestimonialsSection />
      <CtaSection onStartClick={handleStartInterview} />
    </>
  );
};

export default LandingPageContent;