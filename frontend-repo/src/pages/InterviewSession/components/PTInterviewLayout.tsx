'use client';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { Video, Timer, FileText, Mic, PlayCircle, Hourglass, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tldraw } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { useMutation } from '@tanstack/react-query';
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';

// --- 임시 데이터 ---
const mockPTData = {
  problemTitle: '신규 서비스 아키텍처 설계',
  problemDescription:
    '월 100만 사용자를 예상하는 신규 소셜 미디어 서비스의 확장 가능한 백엔드 아키텍처를 설계하고, 주요 기술 선택의 이유를 설명해주세요. 고려사항: 비용, 성능, 확장성. 추가적으로, 데이터베이스 선택과 캐싱 전략에 대해 상세히 설명하고, 예상되는 주요 병목 현상과 해결 방안을 제시해주세요.',
  preparationTime: 300, // 5분
  presentationTime: 600, // 10분
};

export default function PTInterviewLayout() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<'preparing' | 'presenting' | 'finished'>('preparing');
  const [prepTime, setPrepTime] = useState(mockPTData.preparationTime);
  const [presTime, setPresTime] = useState(mockPTData.presentationTime);
  const [recordingId, setRecordingId] = useState<string | null>(null);

  const sessionId = useMemo(() => `pt-session-${crypto.randomUUID()}`, []);
  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);

  const { session, publisher, joinSession, leaveSession, isSessionReady } = useOpenVidu(sessionId, userName);

  // --- 녹화 관련 뮤테이션 ---
  const startRecordingMutation = useMutation({
    mutationFn: (sessionId: string) => startRecording(sessionId),
    onSuccess: (data) => {
      console.log('✅ PT 녹화 시작 API 응답:', data); // 전체 응답 데이터 로깅
      const newRecordingId = data?.recordingId || data?.id;
      if (newRecordingId) {
        setRecordingId(newRecordingId);
        console.log('✅ PT 녹화 시작 성공, 설정된 recordingId:', newRecordingId);
      } else {
        console.error('🔥 PT 녹화 시작은 성공했으나, 응답에서 recordingId를 찾을 수 없습니다.');
        // 여기에 사용자에게 알림을 주는 로직을 추가할 수 있습니다.
      }
    },
    onError: (error) => console.error('🔥 PT 녹화 시작 API 호출 실패', error),
  });

  const stopRecordingMutation = useMutation({
    mutationFn: (recId: string) => stopRecording(recId),
    onSuccess: (data) => {
      console.log('✅ PT 녹화 중지 성공');
      const resultId = data?.interviewUuid || data?.result?.interviewUuid || data?.data?.interviewUuid || 'pt-result-fallback';
      navigate(`/results/${resultId}`);
    },
    onError: (error) => {
      console.error('🔥 PT 녹화 중지 실패', error);
      // 실패하더라도 결과 페이지로 이동 (선택적)
      navigate('/results/pt-result-error');
    },
  });

  // --- useEffect 훅 ---
  useEffect(() => {
    joinSession(sessionId);
    return () => {
      leaveSession();
    };
  }, [joinSession, leaveSession, sessionId]);

  // 타이머 로직
  useEffect(() => {
    if (phase === 'finished') return;

    let timer: NodeJS.Timeout;
    if (phase === 'preparing') {
      if (prepTime <= 0) {
        handleStartPresentation(); // 준비 시간 다 되면 발표 자동 시작
        return;
      }
      timer = setInterval(() => setPrepTime((p) => p - 1), 1000);
    } else if (phase === 'presenting') {
      if (presTime <= 0) {
        handlePresentationFinish(); // 발표 시간 다 되면 자동 종료
        return;
      }
      timer = setInterval(() => setPresTime((p) => p - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [phase, prepTime, presTime]);

  // --- 핸들러 함수 ---
  const handleStartPresentation = () => {
    if (session && isSessionReady) {
      setPhase('presenting');
      startRecordingMutation.mutate(session.sessionId);
    } else {
      console.error("세션이 준비되지 않아 발표를 시작할 수 없습니다.");
      // 사용자에게 알림을 주는 로직 추가 가능
    }
  };

  const handlePresentationFinish = () => {
    if (stopRecordingMutation.isPending || phase === 'finished') return;

    setPhase('finished');
    leaveSession();
    if (recordingId) {
      stopRecordingMutation.mutate(recordingId);
    } else {
      console.warn('녹화 ID가 없어 녹화 중지 API를 호출할 수 없습니다. 결과 페이지로 바로 이동합니다.');
      navigate('/results/pt-result-no-rec-id');
    }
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
        <aside className="w-96 flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-grow flex flex-col gap-6 p-6 rounded-2xl bg-white/70 backdrop-blur-lg shadow-2xl border border-white/30"
          >
            {/* User Video */}
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-900 border-2 border-gray-300">
              {publisher ? (
                <UserVideo streamManager={publisher} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-gray-400">카메라 준비 중...</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-center -mt-3 space-x-4 text-sm font-semibold">
              <div className="flex items-center text-green-600">
                <Mic className="w-4 h-4" />
                <span className="ml-1">마이크 입력 확인됨</span>
              </div>
              <AnimatePresence>
                {(phase === 'presenting' || startRecordingMutation.isPending) && (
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

            {/* Timer */}
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-700">{timerText}</p>
              <div className="flex items-center justify-center text-4xl font-bold text-gray-800 font-mono tracking-widest mt-1">
                {phase === 'preparing' ? <Hourglass className="w-8 h-8 mr-2 text-yellow-600" /> : <Timer className="w-8 h-8 mr-2 text-red-500" />}
                <span>{minutes}:{seconds}</span>
              </div>
            </div>

            {/* Problem Statement */}
            <div className="flex-grow flex flex-col border-t border-gray-200 pt-4">
              <h3 className="flex items-center text-lg font-semibold mb-2 text-gray-900">
                <FileText className="w-5 h-5 mr-2" />
                문제 설명
              </h3>
              <div className="flex-grow space-y-2 text-gray-600 overflow-y-auto pr-2">
                <p className="font-bold text-gray-800">{mockPTData.problemTitle}</p>
                <p className="text-sm leading-relaxed">{mockPTData.problemDescription}</p>
              </div>
            </div>

            {/* Action Button */}
            <div>
              {phase === 'presenting' ? (
                <Button 
                  onClick={handlePresentationFinish} 
                  size="lg" 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={stopRecordingMutation.isPending}
                >
                  {stopRecordingMutation.isPending ? <Loader className="animate-spin mr-2" /> : <Video className="mr-2" />}
                  발표 완료 및 제출
                </Button>
              ) : (
                <Button 
                  onClick={handleStartPresentation} 
                  size="lg" 
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={!isSessionReady || startRecordingMutation.isPending}
                >
                   {startRecordingMutation.isPending ? <Loader className="animate-spin mr-2" /> : <PlayCircle className="mr-2" />}
                  발표 시작
                </Button>
              )}
            </div>
          </motion.div>
        </aside>
      </div>
  );
}