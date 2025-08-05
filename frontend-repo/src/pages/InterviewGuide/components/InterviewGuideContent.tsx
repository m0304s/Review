import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { CheckCircle, AlertTriangle, Play, BookOpen, Video, Clock } from 'lucide-react';

import { guideSections } from '../interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';

const GuideItem = ({ item }: { item: string }) => (
  <li className="flex items-start">
    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
    <span className="text-gray-700">{item}</span>
  </li>
);

const contentVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeInOut' } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.3, ease: 'easeInOut' } },
};

export default function InterviewGuideContent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [activeTab, setActiveTab] = useState<'guide' | 'device'>('guide');

  const interviewType = searchParams.get('type') || 'job'; // 기본값을 job으로 변경
  const job = searchParams.get('job') || 'N/A';
  const company = searchParams.get('company') || 'N/A';
  const count = searchParams.get('count') || '5';

  const interviewTypeMap: { [key: string]: string } = {
    behavioral: '인성',
    tech: '직무',
    presentation: 'PT',
  };

  const displayInterviewType = interviewTypeMap[interviewType.toLowerCase()] || interviewType;

  // 예상 소요 시간 계산
  const estimatedTime = useMemo(() => {
    const questionCount = parseInt(count, 10);
    const timePerQuestion = 3; // 질문당 평균 3분으로 가정
    return questionCount * timePerQuestion;
  }, [count]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      navigate(`/interview/session?type=${interviewType}&job=${job}&company=${company}&count=${count}`);
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, navigate, interviewType, job, company, count]);

  const handleStartCountdown = useCallback(() => {
    setCountdown(5);
  }, []);

  return (
    <>
      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">면접 시작 전 최종 확인</h1>
          <p className="text-md text-gray-600 mt-2">최상의 결과를 위해, 아래 탭을 눌러 항목들을 꼼꼼히 확인해주세요.</p>
        </motion.div>

        <div className="relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20">
          <div className="bg-white/60 backdrop-blur-xl rounded-xl">
            {/* Tab Buttons */}
            <div className="flex border-b border-white/30">
              <button
                onClick={() => setActiveTab('guide')}
                className={`flex-1 p-4 text-center font-semibold flex items-center justify-center transition-colors duration-300 rounded-tl-xl ${
                  activeTab === 'guide' ? 'text-blue-600 bg-white/50' : 'text-gray-500 hover:bg-white/20'
                }`}
              >
                <BookOpen className="w-5 h-5 mr-2" /> 1. 면접 안내사항
              </button>
              <button
                onClick={() => setActiveTab('device')}
                className={`flex-1 p-4 text-center font-semibold flex items-center justify-center transition-colors duration-300 rounded-tr-xl ${
                  activeTab === 'device' ? 'text-blue-600 bg-white/50' : 'text-gray-500 hover:bg-white/20'
                }`}
              >
                <Video className="w-5 h-5 mr-2" /> 2. 장비 확인
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6 sm:p-8 md:p-10 min-h-[400px]">
              <AnimatePresence mode="wait">
                {activeTab === 'guide' && (
                  <motion.div key="guide" variants={contentVariants} initial="hidden" animate="visible" exit="exit">
                    <div className="space-y-4">
                      {guideSections.map((section) => (
                        <div key={section.title}>
                          <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                            <section.icon className="mr-2 text-blue-600" />
                            {section.title}
                          </h3>
                          <ul className="space-y-2 pl-7">
                            {section.items.map((item, index) => <GuideItem key={index} item={item} />)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'device' && (
                  <motion.div key="device" variants={contentVariants} initial="hidden" animate="visible" exit="exit">
                    <DeviceTestSection onReadyChange={setIsReady} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom: Start Section */}
            <div className="text-center p-6 border-t border-white/30 bg-white/20 rounded-b-xl">
              <div className="mb-4 p-3 bg-blue-50/50 border border-blue-200 rounded-lg inline-block">
                <p className="text-blue-800 text-sm">
                  {company} / {job} ({displayInterviewType} 면접, {count}개 질문)
                </p>
              </div>
              
              <div className="flex items-center justify-center gap-4 mt-2">
                <Button 
                  onClick={handleStartCountdown} 
                  disabled={!isReady} 
                  size="lg"
                  className="transform hover:scale-105 transition-transform duration-300"
                >
                  <Play className="mr-2" />
                  {isReady ? "면접 시작하기" : "장비 확인 필요"}
                </Button>
                <div className="flex items-center text-sm text-gray-600 font-semibold">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>예상 소요 시간: 약 {estimatedTime}분</span>
                </div>
              </div>

              {!isReady && (
                <div className="mt-3 flex items-center justify-center text-xs text-red-600">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  <p>장비 확인 탭에서 카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Countdown Modal */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center text-white"
          >
            <p className="text-3xl font-semibold mb-4">잠시 후 면접이 시작됩니다.</p>
            <motion.p 
              key={countdown}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-9xl font-bold"
            >
              {countdown}
            </motion.p>
          </motion.div>
        </div>
      )}
    </>
  );
}