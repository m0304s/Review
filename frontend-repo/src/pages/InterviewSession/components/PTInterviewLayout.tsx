'use client';

import { useEffect, useMemo, useReducer, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { Video, Timer, FileText, Mic, PlayCircle, Hourglass, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tldraw } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { useMutation } from '@tanstack/react-query';
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';
import { useWebSocketStore } from '@/shared/store/websocketStore';

interface PTLayoutProps {
  sessionId: string; // 이제 questionUuid를 받습니다
}

interface PTData {
  problemTitle: string;
  problemDescription: string;
  preparationTime: number;
  presentationTime: number;
  resultId: string;
}

// Reducer
interface PTState {
  phase: 'loading' | 'preparing' | 'presenting' | 'complete';
  ptData: PTData | null;
  prepTime: number;
  presTime: number;
  recordingId: string | null;
}

type PTAction =
  | { type: 'SET_DATA'; payload: PTData }
  | { type: 'START_PRESENTATION' }
  | { type: 'FINISH_PRESENTATION' }
  | { type: 'TICK_PREP' }
  | { type: 'TICK_PRES' }
  | { type: 'SET_RECORDING_ID'; payload: string | null };

const initialState: PTState = {
  phase: 'loading',
  ptData: null,
  prepTime: 0,
  presTime: 0,
  recordingId: null,
};

function ptReducer(state: PTState, action: PTAction): PTState {
  switch (action.type) {
    case 'SET_DATA':
      return {
        ...state,
        ptData: action.payload,
        prepTime: action.payload.preparationTime,
        presTime: action.payload.presentationTime,
        phase: 'preparing',
      };
    case 'START_PRESENTATION':
      return { ...state, phase: 'presenting' };
    case 'FINISH_PRESENTATION':
      return { ...state, phase: 'complete' };
    case 'TICK_PREP':
      return { ...state, prepTime: state.prepTime > 0 ? state.prepTime - 1 : 0 };
    case 'TICK_PRES':
      return { ...state, presTime: state.presTime > 0 ? state.presTime - 1 : 0 };
    case 'SET_RECORDING_ID':
      return { ...state, recordingId: action.payload };
    default:
      return state;
  }
}

export default function PTInterviewLayout({ sessionId }: PTLayoutProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [state, dispatch] = useReducer(ptReducer, initialState);
  const { phase, ptData, prepTime, presTime, recordingId } = state;

  // PT는 questionUuid를 세션 ID로 그대로 사용
  const openViduSessionId = useMemo(() => sessionId, [sessionId]);
  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);

  const { publisher, joinSession, leaveSession, session } = useOpenVidu(openViduSessionId, userName);
  const { connect: connectWebSocket, startInterview: wsStartInterview, completeQuestion: wsCompleteQuestion } = useWebSocketStore();

  // URL/store에서 interviewUuid 복원 (결과 페이지 이동 등 보조용)
  const interviewUuid = useMemo(() => {
    const fromUrl = searchParams.get('interviewUuid');
    if (fromUrl) return fromUrl;
    const storeKey = searchParams.get('storeKey');
    if (!storeKey) return '';
    try {
      const raw = sessionStorage.getItem(storeKey);
      if (!raw) return '';
      const saved = JSON.parse(raw);
      return saved?.interviewUuid || '';
    } catch {
      return '';
    }
  }, [searchParams]);

  // 시작 응답 저장 데이터에서 PT 상세(title/situation 등) 복원
  useEffect(() => {
    const storeKey = searchParams.get('storeKey');
    if (!storeKey) return;
    try {
      const raw = sessionStorage.getItem(storeKey);
      if (!raw) return;
      const saved = JSON.parse(raw);
      // questions[0] 우선 사용, 없으면 ptInitial
      const title = saved?.questions?.[0]?.title || saved?.ptInitial?.title || '';
      const situation = saved?.questions?.[0]?.situation || saved?.ptInitial?.situation || '';
      const preparationTime = saved?.ptInitial?.preparationTime || saved?.preparationTime || 60;
      const presentationTime = saved?.ptInitial?.presentationTime || saved?.presentationTime || 300;
      const resultId = saved?.resultId || '';
      const data: PTData = {
        problemTitle: title,
        problemDescription: situation,
        preparationTime,
        presentationTime,
        resultId,
      };
      dispatch({ type: 'SET_DATA', payload: data });
    } catch (e) {
      console.error('PT 데이터 로드 실패:', e);
    }
  }, [searchParams]);

  const startRecordingMutation = useMutation({
    mutationFn: (interviewId: string) => startRecording(interviewId),
    onSuccess: (data: any) => {
      const newRecordingId = data?.recordingId || data?.id;
      if (newRecordingId) {
        dispatch({ type: 'SET_RECORDING_ID', payload: newRecordingId });
        console.log('✅ PT 녹화 시작 성공:', newRecordingId);
      }
    },
    onError: (e) => console.error('🔥 PT 녹화 시작 실패', e),
  });

  const stopRecordingMutation = useMutation({
    mutationFn: (recId: string) => stopRecording(recId),
    onSuccess: () => console.log('✅ PT 녹화 중지 성공'),
    onError: (e) => console.error('🔥 PT 녹화 중지 실패', e),
  });

  // OpenVidu 세션은 questionUuid로 즉시 조인 (PT 데이터 로딩과 무관)
  useEffect(() => {
    if (openViduSessionId) {
      joinSession(openViduSessionId);
    }
    return () => {
      leaveSession();
    };
  }, [joinSession, leaveSession, openViduSessionId]);

  // PT 진행 동안 WebSocket을 지속 연결: 발표 시작 시 연결 및 진행 상태 설정(총 1문항)
  useEffect(() => {
    if (phase === 'presenting') {
      wsStartInterview(1);
      connectWebSocket();
    }
  }, [phase, wsStartInterview, connectWebSocket]);

  // 페이지 이탈 시 녹화 종료 (컴포넌트 언마운트, 브라우저 뒤로가기, 새로고침 등)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (recordingId) {
        e.preventDefault();
        e.returnValue = '녹화가 진행 중입니다. 페이지를 나가시면 녹화가 종료됩니다.';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (recordingId) {
        console.log('🛑 페이지 이탈 감지 - 녹화 중지 시작');
        console.log('📹 중지할 녹화 ID:', recordingId);
        stopRecording(recordingId)
          .then(() => {
            console.log('✅ 페이지 이탈로 인한 녹화 중지 성공:', recordingId);
          })
          .catch((e) => {
            console.error('❌ 페이지 이탈 시 녹화 중지 실패:', e);
            console.error('실패한 녹화 ID:', recordingId);
          });
      }
    };
  }, [recordingId]);

  const handlePresentationFinish = useCallback(async () => {
    if (recordingId) {
      await stopRecordingMutation.mutateAsync(recordingId);
    }
    // WebSocket 진행 상태: 질문 완료 처리
    wsCompleteQuestion();
    await leaveSession();
    dispatch({ type: 'FINISH_PRESENTATION' });
    // CompletionScreen으로 이동. 여기서 WebSocket으로 answerAttemptId(=리트라이 횟수)를 수신해 이동 처리
    const qs = new URLSearchParams();
    if (interviewUuid) qs.set('resultId', interviewUuid);
    qs.set('type', 'presentation');
    // PT attemptNumber 추적: REVIEW_PT_ATTEMPT_<interviewUuid>
    try {
      if (interviewUuid) {
        const key = `REVIEW_PT_ATTEMPT_${interviewUuid}`;
        const cur = parseInt(sessionStorage.getItem(key) || '0', 10);
        const nextAttempt = Number.isNaN(cur) ? 1 : cur + 1;
        sessionStorage.setItem(key, String(nextAttempt));
        qs.set('attempt', String(nextAttempt));
      }
    } catch {}
    navigate(`/interview/completion?${qs.toString()}`);
  }, [leaveSession, navigate, recordingId, stopRecordingMutation, ptData, interviewUuid, wsCompleteQuestion]);

  // 타이머 로직
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (phase === 'preparing') {
      if (prepTime <= 0) {
        dispatch({ type: 'START_PRESENTATION' });
        return;
      }
      timer = setInterval(() => dispatch({ type: 'TICK_PREP' }), 1000);
    } else if (phase === 'presenting') {
      if (presTime <= 0) {
        handlePresentationFinish();
        return;
      }
      timer = setInterval(() => dispatch({ type: 'TICK_PRES' }), 1000);
    }
    return () => clearInterval(timer);
  }, [phase, prepTime, presTime, handlePresentationFinish]);

  const handleStartPresentation = () => {
    dispatch({ type: 'START_PRESENTATION' });
  };

  // 발표 시작 시 녹화 자동 시작
  useEffect(() => {
    if (phase === 'presenting' && session && publisher && !recordingId && !startRecordingMutation.isPending) {
      console.log('🎥 PT 발표 시작, 녹화를 시작합니다.');
      startRecordingMutation.mutate(session.sessionId);
    }
  }, [phase, session, publisher, recordingId, startRecordingMutation]);

  const remainingTime = phase === 'preparing' ? prepTime : presTime;
  const timerText = phase === 'preparing' ? '준비 시간' : '발표 시간';
  const minutes = Math.floor(remainingTime / 60).toString().padStart(2, '0');
  const seconds = (remainingTime % 60).toString().padStart(2, '0');

  if (phase === 'loading') {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p className="text-lg mb-2">PT 면접 데이터 로딩 중...</p>
        </div>
      </div>
    );
  }

  if (phase === 'complete' || !ptData) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">발표가 종료되었습니다.</h2>
          <p>결과 페이지로 이동합니다...</p>
        </div>
      </div>
    );
  }
  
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
                <p className="font-bold text-gray-800">{ptData.problemTitle}</p>
                <p className="text-sm leading-relaxed">{ptData.problemDescription}</p>
              </div>
            </div>

            {/* Action Button */}
            <div>
              {phase === 'presenting' ? (
                <Button onClick={handlePresentationFinish} size="lg" className="w-full bg-blue-600 hover:bg-blue-700" disabled={stopRecordingMutation.isPending}>
                  <Video className="mr-2" /> 발표 완료 및 제출
                </Button>
              ) : (
                <Button onClick={handleStartPresentation} size="lg" className="w-full bg-green-600 hover:bg-green-700" disabled={startRecordingMutation.isPending}>
                  <PlayCircle className="mr-2" /> 발표 시작
                </Button>
              )}
            </div>
          </motion.div>
        </aside>
      </div>
  );
}