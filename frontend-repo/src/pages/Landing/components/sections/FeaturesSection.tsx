// src/pages/Landing/components/sections/FeaturesSection.tsx
import { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { featuresData } from '../../landingPageData';
import Modal from '@/shared/components/Modal';
import { stagger, fadeInUp } from '../../animations';

type Feature = typeof featuresData[0];

const FeaturesSection = memo(() => {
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
      <motion.section
        id="features"
        className="h-screen bg-gray-50 snap-start flex items-center"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, amount: 0.5 }}
        variants={stagger}
      >
        <div className="max-w-7xl mx-auto px-6 text-center w-full">
          <motion.p variants={fadeInUp} className="text-indigo-600 font-bold mb-2 text-sm">
            맞춤형 면접 유형
          </motion.p>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">
            어떤 면접이든 Re:View와 함께
          </motion.h2>

          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            {featuresData.map((feature) => (
              <motion.button
                variants={fadeInUp}
                key={feature.title}
                onClick={() => setSelectedFeature(feature)}
                className="group bg-white p-6 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-2 border-2 border-transparent hover:border-blue-500 text-left h-full flex flex-col"
              >
                <div className="overflow-hidden rounded-lg mb-4 bg-gray-100">
                  <img
                    src={feature.imgSrc}
                    alt={feature.alt}
                    className="w-full h-48 md:h-56 object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <h3 className="text-xl md:text-2xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm md:text-base leading-relaxed flex-1">
                  {feature.description}
                </p>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </motion.section>

      <Modal isOpen={!!selectedFeature} onClose={() => setSelectedFeature(null)} size="5xl">
        {selectedFeature && (
        <div className="grid md:grid-cols-2 gap-10 p-4">
          <div className="md:col-span-1">
            <img
              src={selectedFeature.imgSrc}
              alt={selectedFeature.alt}
              className="w-full h-[450px] object-contain bg-gray-50 rounded-xl shadow-lg"
              loading="lazy"
            />
          </div>
          <div className="md:col-span-1 flex flex-col">
            <h2 className="text-4xl font-bold mb-5 text-gray-900">{selectedFeature.modalContent.title}</h2>
            <div className="space-y-4 text-lg text-gray-700 leading-relaxed">
              {selectedFeature.modalContent.details.map((detail, index) => (
                <p key={index}>{detail}</p>
              ))}
            </div>
            <div className="mt-auto pt-6 border-t border-gray-200">
              <button
                onClick={() => setSelectedFeature(null)}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors w-full font-semibold text-lg"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
        )}
      </Modal>
    </>
  );
});

export default FeaturesSection;
