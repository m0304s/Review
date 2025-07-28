// src/components/landing/FeaturesSection.tsx
import { featuresData } from '@/data/landingPageData';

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

export default FeaturesSection;
