// src/components/landing/LandingPageContent.tsx
import { useNavigate } from 'react-router-dom';
// import { featuresData, howToSectionsData } from '@/data/landingPageData';

// 임시 더미 데이터 (빌드 통과용)
const featuresData = [
  { imgSrc: '', alt: '', title: 'AI 평가', description: 'AI가 실시간으로 면접을 평가합니다.' },
  { imgSrc: '', alt: '', title: '맞춤 피드백', description: '내 약점과 강점을 분석해줍니다.' },
  { imgSrc: '', alt: '', title: '결과 리포트', description: '면접 결과를 보기 쉽게 제공합니다.' },
];

const howToSectionsData = [
  {
    title: 'AI 면접 준비',
    subtitle: '시작하기',
    description: '간단하게 가입하고 면접을 시작하세요.',
    imageUrl: '',
    imageAlt: '시작 이미지',
  },
  {
    title: 'AI 분석',
    subtitle: '실시간 분석',
    description: '답변을 실시간으로 분석해줍니다.',
    imageUrl: '',
    imageAlt: '분석 이미지',
  },
];

// HeroSection의 내용을 여기에 통합합니다.
const HeroSection = () => {
  const handleStartClick = () => {
    document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLearnMoreClick = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      className="relative text-white text-center py-48 bg-cover bg-center"
      style={{ 
        backgroundImage: "url('https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=2069&auto=format&fit=crop')",
      }}
    >
      <div className="absolute inset-0 bg-black opacity-50"></div>
      <div className="relative max-w-4xl mx-auto px-6">
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          AI 면접, 합격의 지름길
        </h1>
        <p className="text-lg md:text-xl mb-8">
          AI 기반 개인 맞춤형 코칭으로 완벽한 면접 준비
        </p>
        <div className="flex justify-center space-x-4">
          <button
            onClick={handleStartClick}
            className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-blue-700 transition-colors"
          >
            바로 시작하기
          </button>
          <button
            onClick={handleLearnMoreClick}
            className="border border-white bg-white/20 text-white px-6 py-3 rounded-md font-semibold hover:bg-white hover:text-gray-900 transition-colors"
          >
            자세히 보기
          </button>
        </div>
      </div>
    </section>
  );
};

// FeaturesSection의 내용을 여기에 통합합니다.
const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <p className="text-blue-600 font-semibold mb-2">AI 면접 기술</p>
        <h2 className="text-4xl font-bold text-gray-900 mb-12">
          Re:View의 특별한 장점
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {featuresData.map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-lg">
              <img
                src={feature.imgSrc}
                alt={feature.alt}
                className="w-full h-48 object-cover rounded-lg mb-6"
              />
              <h3 className="text-2xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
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
    </div>
  );
};

// CtaSection의 내용을 여기에 통합합니다.
interface CtaSectionProps {
  onStartClick: () => void;
}

const CtaSection = ({ onStartClick }: CtaSectionProps) => {
  return (
    <section id="cta-section" className="py-20 bg-blue-600">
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
      <section id="how-to" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 space-y-24">
          {howToSectionsData.map((data, index) => (
            <HowToSection key={index} {...data} imagePosition={index % 2 === 0 ? 'right' : 'left'} />
          ))}
        </div>
      </section>
      <CtaSection onStartClick={handleStartInterview} />
    </>
  );
};

export default LandingPageContent;
