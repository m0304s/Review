'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
// stopRecording 임포트 추가
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import { motion } from 'framer-motion';
import { Video, Loader, Timer, LogOut } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Modal from '@/shared/components/Modal';
import Button from '@/shared/components/Button';

// 질문/꼬리질문 전개 유틸
type BaseQ = { id?: string | number; question: string };
type FullQ = BaseQ & { followUps?: BaseQ[] };

type ExpandedQ = BaseQ & {
  kind: 'main' | 'follow';
  parentId?: string | number;
  followIndex?: number; // 1부터
};

// --- 유틸: 서버/스토리지 raw 질문을 FullQ로 정규화 ---
function toFullQs(raw: any[]): FullQ[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((q: any) => {
    const id = q?.id ?? q?.questionUuid ?? q?.uuid ?? undefined;
    const question = q?.question ?? q?.title ?? q?.content ?? '';
    const followUps = Array.isArray(q?.followUps)
      ? q.followUps.map((f: any) => ({
          id: f?.id ?? f?.questionUuid ?? f?.uuid ?? undefined,
          question: f?.question ?? f?.title ?? f?.content ?? '',
        }))
      : [];
    return { id, question, followUps };
  });
}

function expandQuestions(qs: FullQ[]): ExpandedQ[] {
  return qs.flatMap((q) => {
    const main: ExpandedQ = { id: q.id, question: q.question, kind: 'main' };
    const tails: ExpandedQ[] = (q.followUps ?? []).map((f, idx) => ({
      id: f.id,
      question: f.question,
      kind: 'follow',
      parentId: q.id,
      followIndex: idx + 1,
    }));
    return [main, ...tails];
  });
}

// ① props 타입
interface InterviewSessionProps {
  interviewType: string;
  interviewUuid: string;
}

// ② 상태/리듀서
interface InterviewState {
  step: 'loading' | 'answering' | 'complete';
  questions: ExpandedQ[]; // 전개된 질문 배열
  currentQuestionIndex: number;
  remainingTime: number;
  resultId: string | null;
  currentRecordingId: string | null; // ✅ 현재 녹화 ID 추가
}

type InterviewAction =
  | { type: 'START_INTERVIEW'; payload: ExpandedQ[] }
  | { type: 'NEXT_QUESTION' }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'TICK' }
  | { type: 'LOAD_QUESTIONS'; payload: ExpandedQ[] }
  | { type: 'SET_RECORDING_ID'; payload: string | null }; // ✅ 액션 타입 추가

const TOTAL_ANSWER_TIME = 60;

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'START_INTERVIEW':
      return { ...state, questions: action.payload, step: 'answering', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
      }
      return { ...state, step: 'complete', resultId: `result-${Date.now()}`, currentRecordingId: null };
    case 'COMPLETE_INTERVIEW':
      return { ...state, step: 'complete', resultId: `result-${Date.now()}`, currentRecordingId: null };
    case 'TICK':
      if (state.remainingTime > 0) {
        return { ...state, remainingTime: state.remainingTime - 1 };
      }
      // 시간이 다 되면 자동으로 다음 질문으로 (녹화 중지 로직은 핸들러에서 처리 필요)
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
      }
      return { ...state, step: 'complete', resultId: `result-${Date.now()}`, currentRecordingId: null };
    case 'LOAD_QUESTIONS':
      return { ...state, questions: action.payload, step: 'answering', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
    case 'SET_RECORDING_ID': // ✅ 리듀서 로직 추가
      return { ...state, currentRecordingId: action.payload };
    default:
      return state;
  }
}

const initialState: InterviewState = {
  step: 'loading',
  questions: [],
  currentQuestionIndex: 0,
  remainingTime: TOTAL_ANSWER_TIME,
  resultId: null,
  currentRecordingId: null, // ✅ 초기 상태 추가
};

const InterviewerPanel = ({ question, time }: { question: string; time: number }) => {
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;
  return (
    <div className="w-full h-full bg-gray-800 rounded-2xl p-8 flex flex-col justify-center items-center text-center">
      <div className="mb-8">
        <p className="text-lg text-gray-400 mb-2">현재 질문</p>
        <p className="text-3xl font-semibold">{question}</p>
      </div>
      <div>
        <Timer className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
        <p className="text-5xl font-bold tracking-tighter">
          {`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}
        </p>
        <p className="text-sm text-gray-400">남은 답변 시간</p>
      </div>
    </div>
  );
};

export default function InterviewSession({ interviewType, interviewUuid }: InterviewSessionProps) {
  const myUserName = useRef('User-' + crypto.randomUUID()).current;
  const navigate = useNavigate();
  const [isConfirming, setIsConfirming] = useState(false);

  const { publisher, subscribers, joinSession, leaveSession } = useOpenVidu(myUserName);

  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, questions, currentQuestionIndex, remainingTime, resultId, currentRecordingId } = state;

  const [searchParams] = useSearchParams();
  const storeKey = searchParams.get('storeKey') || '';

  // ✅ 녹화 시작 뮤테이션 수정
  const startRecordingMutation = useMutation({
    mutationFn: (variables: { interviewId: string }) => startRecording(variables.interviewId),
    onSuccess: (data) => {
      console.log('✅ 녹화 시작 성공, 응답:', data);
      // 백엔드 응답에서 recordingId 추출 (실제 필드명에 맞게 수정 필요)
      const recordingId = data?.recordingId || data?.id; 
      if (recordingId) {
        dispatch({ type: 'SET_RECORDING_ID', payload: recordingId });
      } else {
        console.error('응답에서 recordingId를 찾을 수 없습니다.');
      }
    },
    onError: (error: any) => console.error('🔥 녹화 시작 실패', error),
  });

  // ✅ 녹화 중지 뮤테이션 추가
  const stopRecordingMutation = useMutation({
    mutationFn: (recordingId: string) => stopRecording(recordingId),
    onSuccess: () => console.log('✅ 녹화 중지 성공'),
    onError: (error: any) => console.error('🔥 녹화 중지 실패', error),
  });

  // 세션스토리지 우선 로딩
  useEffect(() => {
    if (!storeKey) return;
    const raw = sessionStorage.getItem(storeKey);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved?.questions) && saved.questions.length > 0) {
          const expanded = expandQuestions(toFullQs(saved.questions));
          dispatch({ type: 'LOAD_QUESTIONS', payload: expanded });
        }
      } catch (error) {
        console.error('세션스토리지 파싱 에러:', error);
      }
    }
  }, [storeKey, dispatch]);

  // 질문이 변경될 때마다 새로운 OpenVidu 세션을 생성하고 녹화를 시작
  useEffect(() => {
    const manageSessionAndRecording = async () => {
      if (questions.length === 0 || step !== 'answering' || !interviewUuid) return;

      try {
        // 이전 세션이 있다면 완전히 종료될 때까지 기다림
        await leaveSession();

        const currentQuestion = questions[currentQuestionIndex];
        const questionId = currentQuestion?.id;
        if (!questionId) {
          console.error(`[Error] Question ID is missing for index: ${currentQuestionIndex}`);
          return;
        }
        
        const newSessionId = questionId.toString();
        await joinSession(newSessionId);
        
        // joinSession이 성공적으로 완료된 후에 녹화 시작
        const data = await startRecordingMutation.mutateAsync({ interviewId: interviewUuid });
        const recordingId = data?.recordingId || data?.id;
        if (recordingId) {
          dispatch({ type: 'SET_RECORDING_ID', payload: recordingId });
        } else {
          console.error('응답에서 recordingId를 찾을 수 없습니다.');
        }

      } catch (error) {
        console.error('[Session & Recording] Error during session management and recording start:', error);
      }
    };

    manageSessionAndRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, questions, step, interviewUuid]);

  // 타이머
  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, 1000);
    return () => clearInterval(timerId);
  }, [step]);

  // 시간 초과 시 다음 질문으로
  useEffect(() => {
    if (remainingTime <= 0 && step === 'answering') {
      handleNextQuestion();
    }
  }, [remainingTime, step]);


  const handleEndInterviewClick = () => {
    setIsConfirming(true);
  };

  const confirmEndInterview = async () => {
    console.log('면접을 종료합니다...');
    if (currentRecordingId) {
      await stopRecordingMutation.mutateAsync(currentRecordingId);
    }
    await leaveSession();
    navigate('/results');
  };

  const handleNextQuestion = async () => {
    if (stopRecordingMutation.isPending) return;

    if (currentRecordingId) {
      await stopRecordingMutation.mutateAsync(currentRecordingId);
      // 녹화 중지 후 상태를 null로 명시적 초기화
      dispatch({ type: 'SET_RECORDING_ID', payload: null });
      
      // 서버 처리를 위한 5초 대기
      console.log('[Delay] Waiting for 5 seconds for server processing...');
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    if (currentQuestionIndex < questions.length - 1) {
      dispatch({ type: 'NEXT_QUESTION' });
    } else {
      // 마지막 질문이었으므로 면접 종료
      confirmEndInterview();
    }
  };

  if (interviewType === 'presentation') return <PTInterviewLayout />;
  if (step === 'complete') return <CompletionScreen resultId={resultId} interviewType={interviewType} />;

  const renderContent = () => {
    if (step === 'loading' || questions.length === 0) {
      return (
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p className="text-lg mb-2">면접 준비 중...</p>
        </div>
      );
    }

    const cur = questions[currentQuestionIndex];

    return (
      <div className="w-full h-full grid md:grid-cols-2 gap-8">
        <div className="flex flex-col">
          <div className="flex-grow">
            <div className="mb-4">
              <h3 className="text-sm text-gray-400 mb-2">내 카메라</h3>
              {publisher ? (
                <div className="relative w-full h-64 rounded-lg overflow-hidden shadow-lg border border-white/20 bg-gray-800">
                  <UserVideo streamManager={publisher} className="w-full h-full" />
                </div>
              ) : (
                <div className="relative w-full h-64 rounded-lg overflow-hidden shadow-lg border border-white/20 bg-gray-800 flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>카메라 초기화 중...</p>
                  </div>
                </div>
              )}
            </div>
            {subscribers.map((sub) => (
              <div key={sub.stream.streamId} className="hidden">
                <UserVideo streamManager={sub} />
              </div>
            ))}
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 grid grid-cols-2 gap-4">
            {/* ✅ 다음 질문 버튼 핸들러 교체 */}
            <button
              onClick={handleNextQuestion}
              disabled={stopRecordingMutation.isPending}
              className="w-full bg-blue-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center disabled:bg-gray-500"
            >
              {stopRecordingMutation.isPending ? <Loader className="animate-spin mr-2" /> : <Video className="mr-2" />}
              다음 질문으로
            </button>
            <button
              onClick={handleEndInterviewClick}
              className="w-full bg-red-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center"
            >
              <LogOut className="mr-2" /> 면접 종료
            </button>
          </motion.div>
        </div>
        <div className="relative">
          {cur.kind === 'follow' && (
            <span className="absolute -top-3 left-0 text-xs px-2 py-1 rounded bg-yellow-600/20 text-yellow-300">
              꼬리질문 {cur.followIndex}
            </span>
          )}
          <InterviewerPanel question={cur.question} time={remainingTime} />
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="w-full h-screen bg-gray-900 text-white p-8 flex flex-col">
        <header className="w-full max-w-7xl mx-auto">
          <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={questions.length || 1} />
        </header>
        <main className="flex-grow flex items-center justify-center max-w-7xl mx-auto w-full">{renderContent()}</main>
      </div>
      <Modal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="면접 종료 확인"
        >
        <p className="text-gray-600 mb-6">정말로 면접을 종료하시겠습니까? 종료 후에는 되돌릴 수 없습니다.</p>
        <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={() => setIsConfirming(false)}>취소</Button>
            <Button variant="danger" onClick={confirmEndInterview}>종료</Button>
        </div>
      </Modal>
    </>
  );
}
