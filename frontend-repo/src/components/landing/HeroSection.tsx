// src/components/landing/HeroSection.tsx
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
  const navigate = useNavigate();

  const handleStartClick = () => {
    // '바로 시작하기' 버튼은 페이지 내 'cta-section' 섹션으로 스크롤합니다.
    document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLearnMoreClick = () => {
    // '자세히 보기' 버튼은 페이지 내 'features' 섹션으로 스크롤합니다.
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

export default HeroSection;