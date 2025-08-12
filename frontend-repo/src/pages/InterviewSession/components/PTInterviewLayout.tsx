'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { Video, Timer, FileText, Mic, PlayCircle, Hourglass, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tldraw } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';

// --- 임시 데이터 ---
const mockPTData = {
  problemTitle: '신규 서비스 아키텍처 설계',
  problemDescription:
    '월 100만 사용자를 예상하는 신규 소셜 미디어 서비스의 확장 가능한 백엔드 아키텍처를 설계하고, 주요 기술 선택의 이유를 설명해주세요. 고려사항: 비용, 성능, 확장성. 추가적으로, 데이터베이스 선택과 캐싱 전략에 대해 상세히 설명하고, 예상되는 주요 병목 현상과 해결 방안을 제시해주세요.',
  preparationTime: 300, // 5분
  presentationTime: 600, // 10분
};
const MOCK_PT_RESULT_ID = 'pt-1';

// SectionHeader 컴포넌트 정의
const SectionHeader = ({ title, isVisible, onToggle, icon: Icon }) => (
  <div className="flex items-center justify-between cursor-pointer" onClick={onToggle}>
    <h3 className="flex items-center text-lg font-semibold text-gray-900">
      <Icon className="w-5 h-5 mr-2" />
      {title}
    </h3>
    {isVisible ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
  </div>
);


export default function PTInterviewLayout() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<'preparing' | 'presenting'>('preparing');
  const [prepTime, setPrepTime] = useState(mockPTData.preparationTime);
  const [presTime, setPresTime] = useState(mockPTData.presentationTime);
  
  const [isCameraVisible, setIsCameraVisible] = useState(true);
  const [isTimerVisible, setIsTimerVisible] = useState(true);

  const sessionId = useMemo(() => `pt-session-${crypto.randomUUID()}`, []);
  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);

  const { publisher, joinSession, leaveSession } = useOpenVidu(sessionId, userName);

  useEffect(() => {
    joinSession(sessionId);
    return () => leaveSession();
  }, [joinSession, leaveSession, sessionId]);

  const handlePresentationFinish = useCallback(() => {
    leaveSession();
    // TODO: 녹화 중지 API 호출 지점
    navigate(`/results/${MOCK_PT_RESULT_ID}`);
  }, [leaveSession, navigate]);

  // 타이머 로직
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (phase === 'preparing') {
      if (prepTime <= 0) {
        setPhase('presenting');
        return;
      }
      timer = setInterval(() => setPrepTime((p) => p - 1), 1000);
    } else if (phase === 'presenting') {
      if (presTime <= 0) {
        handlePresentationFinish();
        return;
      }
      timer = setInterval(() => setPresTime((p) => p - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [phase, prepTime, presTime, handlePresentationFinish]);

  const handleStartPresentation = () => {
    setPhase('presenting');
    // TODO: 녹화 시작 API 호출 지점
  };

  const remainingTime = phase === 'preparing' ? prepTime : presTime;
  const timerText = phase === 'preparing' ? '준비 시간' : '발표 시간';
  const minutes = Math.floor(remainingTime / 60).toString().padStart(2, '0');
  const seconds = (remainingTime % 60).toString().padStart(2, '0');

  return (
      <div className="flex-grow flex p-4 lg:p-6 gap-6">
        {/* Left Side: Whiteboard */}
        <main className="flex-grow flex flex-col rounded-2xl bg-white/70 backdrop-blur-lg shadow-2xl border border-white/30 overflow-hidden">
          <div className="flex-grow bg-white">
            <div className="w-full h-full">
              <Tldraw />
            </div>
          </div>
        </main>

        {/* Right Side: Smart Control Deck */}
        <aside className="w-80 flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-grow flex flex-col gap-4 p-6 rounded-2xl bg-white/70 backdrop-blur-lg shadow-2xl border border-white/30"
          >
            {/* User Video */}
            <div className="border-b border-gray-200 pb-4">
              <SectionHeader 
                title="내 모습" 
                isVisible={isCameraVisible} 
                onToggle={() => setIsCameraVisible(!isCameraVisible)}
                icon={Video}
              />
              <AnimatePresence>
                {isCameraVisible && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 aspect-video w-full rounded-lg overflow-hidden bg-gray-900 border-2 border-gray-300">
                      {publisher ? (
                        <UserVideo streamManager={publisher} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <p className="text-gray-400">카메라 준비 중...</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-center mt-2 space-x-4 text-sm font-semibold">
                      <div className="flex items-center text-green-600">
                        <Mic className="w-4 h-4" />
                        <span className="ml-1">마이크 입력 확인됨</span>
                      </div>
                      <AnimatePresence>
                        {phase === 'presenting' && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center text-red-600"
                          >
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                              className="w-3 h-3 bg-red-600 rounded-full mr-2"
                            />
                            <span>REC</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Timer */}
            <div className="border-b border-gray-200 pb-4">
               <SectionHeader 
                title={timerText}
                isVisible={isTimerVisible}
                onToggle={() => setIsTimerVisible(!isTimerVisible)}
                icon={phase === 'preparing' ? Hourglass : Timer}
              />
              <AnimatePresence>
                {isTimerVisible && (
                   <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center justify-center text-4xl font-bold text-gray-800 font-mono tracking-widest mt-4">
                      <span>{minutes}:{seconds}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Problem Statement */}
            <div className="flex-grow flex flex-col pt-4 overflow-y-auto">
              <h3 className="flex items-center text-xl font-semibold mb-3 text-gray-900">
                <FileText className="w-6 h-6 mr-2" />
                문제 설명
              </h3>
              <div className="flex-grow space-y-3 text-gray-700 overflow-y-auto pr-2">
                <p className="font-bold text-lg text-gray-800">{mockPTData.problemTitle}</p>
                <p className="text-base leading-relaxed">{mockPTData.problemDescription}</p>
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-auto">
              {phase === 'presenting' ? (
                <Button onClick={handlePresentationFinish} size="lg" className="w-full bg-blue-600 hover:bg-blue-700">
                  <Video className="mr-2" /> 발표 완료 및 제출
                </Button>
              ) : (
                <Button onClick={handleStartPresentation} size="lg" className="w-full bg-green-600 hover:bg-green-700">
                  <PlayCircle className="mr-2" /> 발표 시작
                </Button>
              )}
            </div>
          </motion.div>
        </aside>
      </div>
  );
}
