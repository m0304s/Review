// src/pages/Landing/components/sections/CtaSection.tsx
import { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { stagger, fadeInUp } from '../../animations';
import UsersIcon from '@/shared/components/icons/UsersIcon';
import CameraIcon from '@/shared/components/icons/CameraIcon';
import MicrophoneIcon from '@/shared/components/icons/MicrophoneIcon';
import ChartBarIcon from '@/shared/components/icons/ChartBarIcon';
import { interviewTags } from '../../landingPageData';
import Footer from '@/shared/layout/Footer';

interface CtaSectionProps {
  onStartClick: () => void;
  includeFooter?: boolean;
}

const CtaSection = memo(({ onStartClick, includeFooter = false }: CtaSectionProps) => {
    const [userCount, setUserCount] = useState(123);

    useEffect(() => {
        const interval = setInterval(() => {
            setUserCount(prevCount => prevCount + Math.floor(Math.random() * 3) - 1);
        }, 2500);
        return () => clearInterval(interval);
    }, []);

  if (includeFooter) {
    return (
      <div className="h-screen flex flex-col">
        <section
          id="cta-section"
          className="flex-1 bg-gradient-to-br from-blue-700 to-indigo-800 flex items-center justify-center p-4"
        >
          <motion.div
            className="w-full max-w-4xl mx-auto"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.8 }}
            variants={stagger}
          >
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-xl p-6 md:p-8 text-center">
              <motion.div variants={fadeInUp} className="mb-3 text-blue-200 font-semibold flex items-center justify-center text-sm">
                <UsersIcon />
                <span>현재 {userCount}명이 면접을 준비하고 있어요</span>
              </motion.div>
              <motion.h2 variants={fadeInUp} className="text-2xl md:text-3xl font-bold text-white mb-2">
                AI 면접 서비스를 지금 바로 만나<br />보세요
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-sm md:text-base text-blue-100 mb-4 max-w-2xl mx-auto">
                성공적인 면접을 위한 완벽한 솔루션을 제공합니다.<br /> 자신감을 갖고 면접에 임하세요.
              </motion.p>
              <motion.div variants={fadeInUp} className="flex justify-center gap-6 md:gap-10 my-4">
                <CameraIcon />
                <MicrophoneIcon />
                <ChartBarIcon />
              </motion.div>
              <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-2 my-4">
                {interviewTags.map(tag => (
                    <span key={tag} className="bg-white/20 text-white px-2 py-1 rounded-full text-xs md:text-sm font-medium">
                        {tag}
                    </span>
                ))}
              </motion.div>
              <motion.div variants={fadeInUp}>
                <button
                  onClick={onStartClick}
                  className="bg-white text-indigo-600 px-6 py-3 rounded-md text-base font-bold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105"
                >
                  AI 면접 시작하기
                </button>
              </motion.div>
              <motion.p variants={fadeInUp} className="mt-2 text-xs md:text-sm text-blue-200/80">
                지금 가입하고 맞춤형 피드백을 받아보세요
              </motion.p>
            </div>
          </motion.div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <section
      id="cta-section"
      className="min-h-screen bg-gradient-to-br from-blue-700 to-indigo-800 flex items-center justify-center p-4"
    >
      <motion.div
        className="w-full max-w-4xl mx-auto"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, amount: 0.8 }}
        variants={stagger}
      >
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-xl p-6 md:p-10 text-center">
          <motion.div variants={fadeInUp} className="mb-4 text-blue-200 font-semibold flex items-center justify-center text-sm">
            <UsersIcon />
            <span>현재 {userCount}명이 면접을 준비하고 있어요</span>
          </motion.div>
          <motion.h2 variants={fadeInUp} className="text-2xl md:text-4xl font-bold text-white mb-3">
            AI 면접 서비스를 지금 바로 만나<br />보세요
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-sm md:text-base text-blue-100 mb-6 max-w-2xl mx-auto">
            성공적인 면접을 위한 완벽한 솔루션을 제공합니다.<br /> 자신감을 갖고 면접에 임하세요.
          </motion.p>
          <motion.div variants={fadeInUp} className="flex justify-center gap-6 md:gap-12 my-6">
            <CameraIcon />
            <MicrophoneIcon />
            <ChartBarIcon />
          </motion.div>
          <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-2 my-6">
            {interviewTags.map(tag => (
                <span key={tag} className="bg-white/20 text-white px-2 py-1 rounded-full text-xs md:text-sm font-medium">
                    {tag}
                </span>
            ))}
          </motion.div>
          <motion.div variants={fadeInUp}>
            <button
              onClick={onStartClick}
              className="bg-white text-indigo-600 px-6 py-3 rounded-md text-base font-bold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105"
            >
              AI 면접 시작하기
            </button>
          </motion.div>
          <motion.p variants={fadeInUp} className="mt-3 text-xs md:text-sm text-blue-200/80">
            지금 가입하고 맞춤형 피드백을 받아보세요
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
});

export default CtaSection;
