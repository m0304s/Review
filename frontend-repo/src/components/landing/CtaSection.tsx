// src/components/landing/CtaSection.tsx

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
          성공적인 면접을 위한 완벽한 솔루션을 제공합니다. 자신감을 갖고 면접에
          임하세요.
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

export default CtaSection;
