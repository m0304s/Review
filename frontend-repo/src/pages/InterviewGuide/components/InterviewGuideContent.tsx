// src/pages/InterviewGuide/components/InterviewGuideContent.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Play, ChevronRight, BookText, Video, Clock } from 'lucide-react';

import { guideSections } from '@/pages/InterviewGuide/interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';
import apiClient from '@/shared/api/client';

// --- 하위 컴포넌트 ---

const GuideItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start py-1">
    <ChevronRight className="w-5 h-5 text-blue-500 mr-2 mt-1 flex-shrink-0" />
    <span className="text-gray-600">{children}</span>
  </li>
);

// --- 메인 컴포넌트 ---

export default function InterviewGuideContent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [activeTab, setActiveTab] = useState<'guide' | 'device'>('guide');

  const interviewTypeParam = searchParams.get('type') || 'tech';
  const jobName = searchParams.get('jobName') || 'N/A';
  const companyName = searchParams.get('companyName') || 'N/A';
  const count = searchParams.get('count') || '5';

  const interviewTypeDisplay = useMemo(() => {
    const map: { [key: string]: string } = {
      'tech': '직무', 'presentation': 'PT', 'behavioral': '인성'
    };
    return map[interviewTypeParam] || '직무';
  }, [interviewTypeParam]);

  const handleStartInterview = async () => {
    if (!isReady || isStarting) return;
    setIsStarting(true);

    const typeMap: { [key: string]: 'JOB' | 'PT' | 'TENACITY' } = {
      'tech': 'JOB', 'presentation': 'PT', 'behavioral': 'TENACITY'
    };

    const startPayload = {
      recruitUuid: searchParams.get('recruitUuid'),
      resumeUuid: searchParams.get('resumeUuid'),
      portfolioUuid: searchParams.get('portfolioUuid'),
      scriptFileUuid: searchParams.get('scriptFileUuid'),
      interviewType: typeMap[interviewTypeParam] || 'JOB'
    };

    try {
      if (!startPayload.recruitUuid) {
        throw new Error("Recruit UUID가 없습니다.");
      }
      await apiClient.post('/api/interview/start', startPayload);
      setCountdown(5);
    } catch (e) {
      console.error('면접 세션 생성 실패:', e);
      alert('면접 세션 생성에 실패했습니다. 설정 페이지로 돌아갑니다.');
      navigate('/interview/setup');
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      const sessionParams = new URLSearchParams(searchParams);
      navigate(`/interview/session?${sessionParams.toString()}`);
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, navigate, searchParams]);

  const tabVariants = {
    hidden: { opacity: 0, filter: 'blur(4px)', y: 10 },
    visible: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, filter: 'blur(4px)', y: -10, transition: { duration: 0.2 } },
  };

  return (
    <main className="px-4 py-12 animated-gradient-bg-light">
      <div className="max-w-4xl mx-auto space-y-10">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">면접 준비</h1>
          <p className="text-lg text-gray-600">최상의 결과를 위해, 시작 전 안내사항을 꼼꼼히 확인해주세요.</p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl shadow-lg border border-gray-200/80 flex flex-col"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex border-b border-gray-200">
            <button 
              onClick={() => setActiveTab('guide')}
              className={`flex-1 p-5 font-semibold text-center flex items-center justify-center transition-colors duration-300 ${activeTab === 'guide' ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <BookText className="w-5 h-5 mr-2" />
              1. 면접 안내사항
            </button>
            <button 
              onClick={() => setActiveTab('device')}
              className={`flex-1 p-5 font-semibold text-center flex items-center justify-center transition-colors duration-300 ${activeTab === 'device' ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <Video className="w-5 h-5 mr-2" />
              2. 장비 확인 및 면접 시작
            </button>
          </div>
          
          <div className="p-8 grid">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={tabVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="col-start-1 row-start-1"
              >
                {activeTab === 'guide' && (
                  <div className="flex flex-col justify-between min-h-[600px]">
                    {/* 콘텐츠 영역 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {guideSections.map((section) => (
                        <div key={section.title} className="p-4 bg-gray-50/80 rounded-lg border">
                          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                            <section.icon className="mr-2 text-blue-600" />
                            {section.title}
                          </h3>
                          <ul className="space-y-2">
                            {section.items.map((item, index) => <GuideItem key={index}>{item}</GuideItem>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                    {/* 액션 버튼 영역 */}
                    <div className="mt-8 pt-8 border-t border-gray-200 text-center">
                      <Button onClick={() => setActiveTab('device')} size="lg" className="w-full md:w-auto shadow-lg">
                        장비 확인으로 이동 <ChevronRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}

                {activeTab === 'device' && (
                  <div className="flex flex-col justify-between min-h-[600px]">
                    {/* 콘텐츠 영역 */}
                    <DeviceTestSection onReadyChange={setIsReady} />
                    {/* 액션 버튼 영역 */}
                    <div className="mt-8 pt-8 border-t border-gray-200 text-center transition-opacity duration-500"
                         style={{ opacity: isReady ? 1 : 0.4, pointerEvents: isReady ? 'auto' : 'none' }}
                    >
                      <h3 className="text-xl font-bold text-gray-800 mb-4">
                        {isReady ? '모든 준비가 완료되었습니다!' : '장비 확인을 진행해주세요'}
                      </h3>
                      <div className="mb-6 p-5 bg-blue-50 border border-blue-200 rounded-xl inline-block shadow-sm">
                        <h4 className="text-lg font-semibold text-blue-800">선택한 면접 정보</h4>
                        <p className="text-blue-700 mt-2">
                          {companyName} / {jobName} ({interviewTypeDisplay} 면접, {count}개 질문)
                        </p>
                      </div>
                      <div className="flex items-center justify-center text-sm text-gray-600 font-semibold mb-4">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>예상 소요 시간: 약 15분</span>
                      </div>
                      <Button onClick={handleStartInterview} disabled={!isReady || isStarting} size="lg" className="w-full md:w-auto shadow-lg">
                        <Play className="mr-2" />
                        {isStarting ? "세션 생성 중..." : "면접 시작하기"}
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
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
    </main>
  );
}
