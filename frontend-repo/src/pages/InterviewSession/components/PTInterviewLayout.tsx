'use client';

import { useEffect, useReducer, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import ProblemStatement from './ProblemStatement';
import Whiteboard from './Whiteboard';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';
import { Video, Loader, AlertTriangle } from 'lucide-react';

// --- 컴포넌트 Props 정의 ---
interface PTInterviewLayoutProps {
  interviewUuid: string;
  questionUuid: string;
  title: string;
  situation: string;
  onComplete: () => void; // 면접 완료 시 호출될 콜백 함수
}

// --- 상태 및 리듀서 정의 ---
interface PTState {
  step: 'presenting' | 'submitting' | 'error';
  recordingId: string | null;
  error: string | null;
}

type PTAction =
  | { type: 'SUBMIT_INITIATED' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_FAILURE'; payload: string }
  | { type: 'SET_RECORDING_ID'; payload: string | null };

function ptReducer(state: PTState, action: PTAction): PTState {
  switch (action.type) {
    case 'SUBMIT_INITIATED':
      return { ...state, step: 'submitting', error: null };
    case 'SUBMIT_SUCCESS':
      // 성공 시 외부 콜백을 통해 완료 처리
      return { ...state, step: 'presenting' }; // 상태는 유지
    case 'SUBMIT_FAILURE':
      return { ...state, step: 'error', error: action.payload };
    case 'SET_RECORDING_ID':
      return { ...state, recordingId: action.payload };
    default:
      return state;
  }
}

const initialState: PTState = {
  step: 'presenting',
  recordingId: null,
  error: null,
};

export default function PTInterviewLayout({
  interviewUuid,
  questionUuid,
  title,
  situation,
  onComplete,
}: PTInterviewLayoutProps) {
  const [state, dispatch] = useReducer(ptReducer, initialState);
  const { step, recordingId, error } = state;

  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);
  const { publisher, joinSessionWithQuestion, leaveSession } = useOpenVidu(interviewUuid, userName);

  // --- 답변 제출 뮤테이션 ---
  const { mutate: submitPresentation, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      if (!recordingId) {
        throw new Error('녹화 ID가 없습니다.');
      }
      console.log('[PT-submit] 1. 녹화 중지를 요청합니다. recordingId:', recordingId);
      await stopRecording(recordingId);
      console.log('[PT-submit] 1. 녹화 중지 성공.');

      // PT 면접은 다음 질문이 없으므로, 여기서 완료 처리.
    },
    onSuccess: () => {
      dispatch({ type: 'SUBMIT_SUCCESS' });
      leaveSession();
      onComplete(); // 상위 컴포넌트에 완료 알림
    },
    onError: (err) => {
      dispatch({ type: 'SUBMIT_FAILURE', payload: err.message });
    },
  });

  // --- 초기 세션 참여 및 녹화 시작 ---
  useEffect(() => {
    const setupSessionAndRecording = async () => {
      try {
        console.log('[PT-setup] 1. OpenVidu 세션 참여를 시작합니다. questionUuid:', questionUuid);
        await joinSessionWithQuestion(questionUuid);
        console.log('[PT-setup] 1. OpenVidu 세션 참여 성공.');

        console.log('[PT-setup] 2. 녹화 시작을 요청합니다. questionUuid:', questionUuid);
        const recordingResponse = await startRecording(questionUuid);
        console.log('[PT-setup] 2. 녹화 시작 성공. Response:', recordingResponse);
        dispatch({ type: 'SET_RECORDING_ID', payload: recordingResponse.recordingId });

      } catch (err: any) {
        console.error('[PT-setup] 설정 중 오류 발생:', err);
        dispatch({ type: 'SUBMIT_FAILURE', payload: 'PT 면접 설정에 실패했습니다: ' + err.message });
      }
    };

    setupSessionAndRecording();

    return () => {
      if (recordingId) {
        stopRecording(recordingId);
      }
      leaveSession();
    };
  }, [questionUuid]); // questionUuid가 변경될 때만 실행

  const handlePresentationFinish = () => {
    dispatch({ type: 'SUBMIT_INITIATED' });
    submitPresentation();
  };

  if (step === 'error') {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-red-50 text-red-700">
        <AlertTriangle className="w-16 h-16 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">오류 발생</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full text-gray-800 p-4 md:p-8">
      <header className="w-full max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">PT 면접</h1>
        <p className="text-gray-600">주어진 문제에 대해 화이트보드를 사용하여 발표를 진행해주세요.</p>
      </header>
      <main className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Main Content: Whiteboard and Problem */}
        <div className="flex-grow flex flex-col gap-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <ProblemStatement title={title} description={situation} />
          </div>
          <div className="flex-grow min-h-[500px] bg-white rounded-2xl shadow-lg border border-gray-200">
            <Whiteboard />
          </div>
        </div>

        {/* Side Panel: Camera and Controls */}
        <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-8">
          <div className="aspect-video w-full bg-black rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            {publisher ? (
              <UserVideo streamManager={publisher} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-800 text-white">
                <Loader className="w-8 h-8 animate-spin" />
                <p className="ml-2">카메라 준비 중...</p>
              </div>
            )}
          </div>
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">PT 발표 진행중</h3>
              <p className="text-sm text-gray-600">준비가 끝나면 발표를 마치고 결과를 확인하세요.</p>
            </div>
            <Button
              onClick={handlePresentationFinish}
              size="lg"
              className="w-full mt-6"
              disabled={isSubmitting || !publisher}
            >
              {isSubmitting ? (
                <><Loader className="mr-2 animate-spin" /> 제출 중...</>
              ) : (
                <><Video className="mr-2" /> 발표 완료</>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
