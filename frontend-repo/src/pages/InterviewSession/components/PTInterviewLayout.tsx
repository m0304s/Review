'use client';

import { useEffect, useMemo, useReducer, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { Video, Timer, FileText, Mic, PlayCircle, Hourglass, Loader, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tldraw } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { useMutation } from '@tanstack/react-query';
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';

interface PTLayoutProps {
  sessionId: string; // interviewUuid from URL
  isLoggedIn: boolean;
}

interface PTData {
  interviewUuid: string;
  questionUuid: string;
  title: string;
  situation: string;
  preparationTime: number;
  presentationTime: number;
  resultId: string;
}

// Reducer
interface PTState {
  phase: 'loading' | 'preparing' | 'presenting' | 'complete' | 'error';
  ptData: PTData | null;
  prepTime: number;
  presTime: number;
  recordingId: string | null;
  errorMessage: string | null;
}

type PTAction =
  | { type: 'SET_DATA'; payload: PTData }
  | { type: 'START_PRESENTATION' }
  | { type: 'FINISH_PRESENTATION' }
  | { type: 'TICK_PREP' }
  | { type: 'TICK_PRES' }
  | { type: 'SET_RECORDING_ID'; payload: string | null }
  | { type: 'SET_ERROR'; payload: string };

const initialState: PTState = {
  phase: 'loading',
  ptData: null,
  prepTime: 0,
  presTime: 0,
  recordingId: null,
  errorMessage: null,
};

function ptReducer(state: PTState, action: PTAction): PTState {
  switch (action.type) {
    case 'SET_DATA':
      return {
        ...state,
        ptData: action.payload,
        prepTime: action.payload.preparationTime || 600,
        presTime: action.payload.presentationTime || 300,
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
    case 'SET_ERROR':
      return { ...state, phase: 'error', errorMessage: action.payload };
    default:
      return state;
  }
}

export default function PTInterviewLayout({ sessionId, isLoggedIn }: PTLayoutProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [state, dispatch] = useReducer(ptReducer, initialState);
  const { phase, ptData, prepTime, presTime, recordingId, errorMessage } = state;

  useEffect(() => {
    const storeKey = searchParams.get('storeKey');
    if (!storeKey) {
      dispatch({ type: 'SET_ERROR', payload: '세션 정보를 찾을 수 없습니다.' });
      return;
    }

    const raw = sessionStorage.getItem(storeKey);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        // 'ptInitial' 객체에서 데이터를 추출하도록 수정
        const ptInitial = saved.ptInitial;
        if (ptInitial && ptInitial.questionUuid) {
            const transformedData: PTData = {
                interviewUuid: saved.interviewUuid,
                questionUuid: ptInitial.questionUuid,
                title: ptInitial.title,
                situation: ptInitial.situation,
                preparationTime: 600, // 임시값
                presentationTime: 300, // 임시값
                resultId: saved.interviewUuid,
            };
            dispatch({ type: 'SET_DATA', payload: transformedData });
        } else {
            throw new Error('저장된 세션 데이터에 ptInitial 정보가 없습니다.');
        }
      } catch (error) {
        console.error('세션스토리지 파싱 에러:', error);
        const message = error instanceof Error ? error.message : '세션 데이터를 불러오는 데 실패했습니다.';
        dispatch({ type: 'SET_ERROR', payload: message });
      }
    } else {
        dispatch({ type: 'SET_ERROR', payload: '저장된 세션 데이터가 없습니다.' });
    }
  }, [searchParams, dispatch]);

  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);

  const { publisher, joinSession, leaveSession, session } = useOpenVidu(sessionId, userName);

  useEffect(() => {
    if (phase === 'preparing') {
      joinSession(sessionId);
    }
    return () => {
      if (phase === 'preparing' || phase === 'presenting') {
        leaveSession();
      }
    };
  }, [phase, sessionId, joinSession, leaveSession]);

  const startRecordingMutation = useMutation({
    mutationFn: (recInterviewId: string) => startRecording(recInterviewId),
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

  const handlePresentationFinish = useCallback(async () => {
    if (recordingId) {
      await stopRecordingMutation.mutateAsync(recordingId);
    }
    await leaveSession();
    dispatch({ type: 'FINISH_PRESENTATION' });
    if (ptData) {
      navigate(`/results/${ptData.interviewUuid}`);
    }
  }, [leaveSession, navigate, recordingId, stopRecordingMutation, ptData]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (phase === 'preparing' && prepTime <= 0) {
      dispatch({ type: 'START_PRESENTATION' });
    } else if (phase === 'presenting' && presTime <= 0) {
      handlePresentationFinish();
    } else if (phase === 'preparing') {
      timer = setInterval(() => dispatch({ type: 'TICK_PREP' }), 1000);
    } else if (phase === 'presenting') {
      timer = setInterval(() => dispatch({ type: 'TICK_PRES' }), 1000);
    }
    return () => clearInterval(timer);
  }, [phase, prepTime, presTime, handlePresentationFinish]);

  useEffect(() => {
    if (phase === 'presenting' && session && publisher && !recordingId && !startRecordingMutation.isPending && ptData?.questionUuid) {
      const interviewIdForRecording = sessionId;
      console.log('--- PTInterviewLayout 녹화 시작 useEffect ---');
      console.log('녹화 시작 조건 충족 (phase, session, publisher 등)');
      console.log('전달할 interviewId:', interviewIdForRecording);
      
      if (interviewIdForRecording) {
        startRecordingMutation.mutate({ interviewId: interviewIdForRecording });
      } else {
        console.error('🔥 녹화 시작 실패: interviewId (sessionId prop)가 유효하지 않습니다.');
      }
    }
  }, [phase, session, publisher, recordingId, startRecordingMutation, ptData?.questionUuid, sessionId]);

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

  if (phase === 'error') {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center text-red-500">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
          <p>데이터를 불러오는 데 실패했습니다.</p>
          <p>{errorMessage}</p>
          <Button onClick={() => navigate('/')} size="lg" className="mt-4">
            홈으로 돌아가기
          </Button>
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
        <main className="flex-grow flex flex-col rounded-2xl bg-white/70 backdrop-blur-lg shadow-2xl border border-white/30 overflow-hidden">
          <div className="flex-grow bg-white">
            <div className="w-full h-full">
              <Tldraw />
            </div>
          </div>
        </main>
        <aside className="w-96 flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-grow flex flex-col gap-6 p-6 rounded-2xl bg-white/70 backdrop-blur-lg shadow-2xl border border-white/30"
          >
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
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-700">{timerText}</p>
              <div className="flex items-center justify-center text-4xl font-bold text-gray-800 font-mono tracking-widest mt-1">
                {phase === 'preparing' ? <Hourglass className="w-8 h-8 mr-2 text-yellow-600" /> : <Timer className="w-8 h-8 mr-2 text-red-500" />}
                <span>{minutes}:{seconds}</span>
              </div>
            </div>
            <div className="flex-grow flex flex-col border-t border-gray-200 pt-4">
              <h3 className="flex items-center text-lg font-semibold mb-2 text-gray-900">
                <FileText className="w-5 h-5 mr-2" />
                문제 설명
              </h3>
              <div className="flex-grow space-y-2 text-gray-600 overflow-y-auto pr-2">
                <p className="font-bold text-gray-800">{ptData.title}</p>
                <p className="text-sm leading-relaxed">{ptData.situation}</p>
              </div>
            </div>
            <div>
              {phase === 'presenting' ? (
                <Button onClick={handlePresentationFinish} size="lg" className="w-full bg-blue-600 hover:bg-blue-700" disabled={stopRecordingMutation.isPending}>
                  <Video className="mr-2" /> 발표 완료 및 제출
                </Button>
              ) : (
                <Button onClick={() => dispatch({ type: 'START_PRESENTATION' })} size="lg" className="w-full bg-green-600 hover:bg-green-700" disabled={startRecordingMutation.isPending || !isLoggedIn}>
                  <PlayCircle className="mr-2" /> 발표 시작
                </Button>
              )}
            </div>
          </motion.div>
        </aside>
      </div>
  );
}
