'use client';

import { useEffect, useMemo, useReducer, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { Video, Timer, FileText, Mic, PlayCircle, Hourglass, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tldraw } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { useMutation, useQuery } from '@tanstack/react-query';
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';
import apiClient from '@/shared/api/client';

interface PTLayoutProps {
  sessionId: string;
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

export default function PTInterviewLayout({ sessionId: interviewUuid }: PTLayoutProps) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(ptReducer, initialState);
  const { phase, ptData, prepTime, presTime, recordingId } = state;

  const openViduSessionId = useMemo(() => `pt-session-${interviewUuid}`, [interviewUuid]);
  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);

  const { publisher, joinSession, leaveSession, session } = useOpenVidu(openViduSessionId, userName);

  // 데이터 로딩
  const { isLoading, error, data: queryData, isSuccess } = useQuery<PTData>({
    queryKey: ['ptData', interviewUuid],
    queryFn: async () => {
      const response = await apiClient.get(`/api/interview/pt/${interviewUuid}`);
      return response.data;
    },
    enabled: !!interviewUuid,
  });

  useEffect(() => {
    if (isSuccess && queryData) {
      dispatch({ type: 'SET_DATA', payload: queryData });
    }
  }, [isSuccess, queryData]);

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

  useEffect(() => {
    if (ptData) {
      joinSession(openViduSessionId);
    }
    return () => {
      leaveSession();
    };
  }, [ptData, joinSession, leaveSession, openViduSessionId]);

  const handlePresentationFinish = useCallback(async () => {
    if (recordingId) {
      await stopRecordingMutation.mutateAsync(recordingId);
    }
    await leaveSession();
    dispatch({ type: 'FINISH_PRESENTATION' });
    if (ptData) {
      navigate(`/results/${ptData.resultId}`);
    }
  }, [leaveSession, navigate, recordingId, stopRecordingMutation, ptData]);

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

  if (isLoading || phase === 'loading') {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p className="text-lg mb-2">PT 면접 데이터 로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center text-red-500">
          <p>데이터를 불러오는 데 실패했습니다.</p>
          <p>{(error as Error).message}</p>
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