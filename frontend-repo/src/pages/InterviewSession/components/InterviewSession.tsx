'use client';

import { useEffect, useReducer,useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInterviewQuestionsAPI } from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import type { InterviewData } from '@/shared/types/interview';
import { motion } from 'framer-motion';
import { Video, Loader, AlertTriangle, Timer } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';

// ① 이 파일 안에 props 타입을 선언
interface InterviewSessionProps {
  interviewType: string;
  sessionId: string;        // 페이지에서 내려주는 고유 세션 ID
}

// --- 상태 및 리듀서 단순화 ---
interface InterviewState {
  step: 'loading' | 'answering' | 'complete';
  questions: InterviewData['questions'];
  currentQuestionIndex: number;
  remainingTime: number; // 남은 시간
  resultId: string | null;
}

type InterviewAction =
  | { type: 'START_INTERVIEW'; payload: InterviewData['questions'] }
  | { type: 'NEXT_QUESTION' }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'TICK' };

const TOTAL_ANSWER_TIME = 300; // 질문당 답변 시간 (초), 예: 5분

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'START_INTERVIEW':
      return {
        ...state,
        questions: action.payload,
        step: 'answering',
        currentQuestionIndex: 0,
        remainingTime: TOTAL_ANSWER_TIME,
      };
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return {
          ...state,
          currentQuestionIndex: state.currentQuestionIndex + 1,
          remainingTime: TOTAL_ANSWER_TIME,
        };
      }
      // 마지막 질문이었으면 완료 처리
      const resultId = `result-${Date.now()}`;
      return { ...state, step: 'complete', resultId };
    case 'COMPLETE_INTERVIEW':
      const finalResultId = `result-${Date.now()}`;
      return { ...state, step: 'complete', resultId: finalResultId };
    case 'TICK':
      if (state.remainingTime > 0) {
        return { ...state, remainingTime: state.remainingTime - 1 };
      }
      // 시간이 다 되면 자동으로 다음 질문으로
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME };
      }
      const timeoutResultId = `result-${Date.now()}`;
      return { ...state, step: 'complete', resultId: timeoutResultId };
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
};

const InterviewerPanel = ({ question, time }: { question: string; time: number }) => {
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;

  return (
    <div className="w-full h-full bg-sky-100 rounded-2xl shadow-lg border border-sky-200 p-8 flex flex-col justify-center items-center text-center">
      <div className="mb-8">
        <p className="text-lg text-gray-500 mb-2">현재 질문</p>
        <p className="text-3xl font-bold text-gray-800">{question}</p>
      </div>
      <div className="text-center">
        <Timer className="w-16 h-16 mx-auto text-sky-500 mb-4" />
        <p className="text-5xl font-bold tracking-tighter text-gray-900">{`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}</p>
        <p className="text-sm text-gray-500">남은 답변 시간</p>
      </div>
    </div>
  );
};

// --- 메인 컴포넌트 ---

export default function InterviewSession({ interviewType, sessionId }: InterviewSessionProps) {
  // 세션 ID는 부모가 준 값 그대로 사용
  const mySessionId = sessionId;

  // 사용자는 한 번만 생성되도록 useRef
  const myUserName = useRef('User-' + crypto.randomUUID()).current;
  const {
  // session,
  publisher,
  // subscribers,
  joinSession,
  leaveSession
  } = useOpenVidu(mySessionId, myUserName);

  useEffect(() => {
    joinSession();
    console.log("[InterviewSession] publisher:", publisher);
    return () => {
      leaveSession();
    };
  }, [publisher]);

  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, questions, currentQuestionIndex, remainingTime, resultId } = state;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['interviewQuestions', interviewType],
    queryFn: () => getInterviewQuestionsAPI(interviewType),
    enabled: interviewType !== 'presentation',
  });

  useEffect(() => {
    if (data && data.questions) {
      dispatch({ type: 'START_INTERVIEW', payload: data.questions });
    }
  }, [data]);

  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(timerId);
  }, [step]);

  if (interviewType === 'presentation') return <PTInterviewLayout />;
  if (step === 'complete') return <CompletionScreen resultId={resultId} interviewType={interviewType} />;

  const renderContent = () => {
    if (step === 'loading' || isLoading) {
      return <div className="text-center text-gray-600"><Loader className="w-12 h-12 animate-spin mx-auto mb-4" />면접 준비 중...</div>;
    }
    if (isError) {
      return <div className="text-center text-red-600"><AlertTriangle className="w-12 h-12 mx-auto mb-4" />질문 로딩 실패: {error.message}</div>;
    }
    if (!questions || questions.length === 0) {
      return <div className="text-center text-gray-600">면접 질문이 없습니다.</div>;
    }

    return (
      <div className="w-full h-full grid md:grid-cols-2 gap-8">
        {/* Left Panel: Camera */}
        <div className="flex flex-col">
            <div className="flex-grow bg-black rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            {publisher && (
              <div className="relative w-full h-full">
                {/* UserVideo just renders the <video> element */}
                <UserVideo
                  streamManager={publisher} className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            )}

          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <button onClick={() => dispatch({ type: 'NEXT_QUESTION' })} className="w-full bg-blue-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center shadow-md">
              <Video className="mr-2" /> 다음 질문으로
            </button>
          </motion.div>
        </div>
        {/* Right Panel: Timer & Question */}
        <InterviewerPanel question={questions[currentQuestionIndex].question} time={remainingTime} />
      </div>
    );
  };

  return (
    <div className="w-full text-gray-800 p-4 md:p-8">
      <header className="w-full max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI 모의면접</h1>
        <p className="text-gray-600">실제 면접과 같이 자세를 바르게 하고, 카메라를 응시하며 답변해주세요.</p>
        <div className="mt-6">
          <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={questions?.length || 1} />
        </div>
      </header>
      <main className="flex-grow flex items-center justify-center max-w-7xl mx-auto w-full">
        {renderContent()}
      </main>
    </div>
  );
}
