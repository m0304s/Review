'use client';

import { useEffect, useReducer, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInterviewQuestionsAPI } from '@/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import type { InterviewData } from '@/types/interview';
import { motion } from 'framer-motion';
import { Video, Loader, AlertTriangle, Timer } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/hooks/useOpenVidu';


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

// --- UI 컴포넌트 ---

// const UserVideoWithGuide = () => {
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     let stream: MediaStream | null = null;
//     const startWebcam = async () => {
//       try {
//         stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         if (videoRef.current) videoRef.current.srcObject = stream;
//         setError(null);
//       } catch (err) {
//         setError("카메라/마이크에 접근할 수 없습니다. 권한을 확인해주세요.");
//       }
//     };
//     startWebcam();
//     return () => stream?.getTracks().forEach(track => track.stop());
//   }, []);

//   return (
//     <div className="relative w-full h-full bg-gray-900 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
//       {error ? (
//         <div className="text-center text-red-400 p-4">
//           <MicOff className="w-12 h-12 mx-auto mb-4" />
//           <p>{error}</p>
//         </div>
//       ) : (
//         <>
//           <video ref={videoRef} autoPlay muted className="w-full h-full object-cover scale-x-[-1]"></video>
//           {/* 얼굴 가이드라인 */}
//           <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//             <div className="w-2/3 h-3/4 border-2 border-white/30 border-dashed rounded-full" />
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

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
        <p className="text-5xl font-bold tracking-tighter">{`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}</p>
        <p className="text-sm text-gray-400">남은 답변 시간</p>
      </div>
    </div>
  );
};

// --- 메인 컴포넌트 ---

export default function InterviewSession({ interviewType }: { interviewType: string }) {
  const [mySessionId] = useState('SessionA');
  const [myUserName] = useState('User' + Math.floor(Math.random() * 100));

  const {
  // session,
  publisher,
  // subscribers,
  joinSession,
  leaveSession
  } = useOpenVidu(mySessionId, myUserName);

  useEffect(() => {
    joinSession();
    return () => {
      leaveSession();
    };
  }, []);
  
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
      return <div className="text-center"><Loader className="w-12 h-12 animate-spin mx-auto mb-4" />면접 준비 중...</div>;
    }
    if (isError) {
      return <div className="text-center text-red-400"><AlertTriangle className="w-12 h-12 mx-auto mb-4" />질문 로딩 실패: {error.message}</div>;
    }
    if (!questions || questions.length === 0) {
      return <div className="text-center">면접 질문이 없습니다.</div>;
    }

    return (
      <div className="w-full h-full grid md:grid-cols-2 gap-8">
        {/* Left Panel: Camera */}
        <div className="flex flex-col">
            <div className="flex-grow">
            {publisher && (
              <div className="rounded-lg overflow-hidden shadow-lg border border-white/20">
                <UserVideo streamManager={publisher} />
              </div>
            )}
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <button onClick={() => dispatch({ type: 'NEXT_QUESTION' })} className="w-full bg-blue-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center">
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
    <div className="w-full h-screen bg-gray-900 text-white p-8 flex flex-col">
      <header className="w-full max-w-7xl mx-auto">
        <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={questions?.length || 1} />
      </header>
      <main className="flex-grow flex items-center justify-center max-w-7xl mx-auto w-full">
        {renderContent()}
      </main>
    </div>
  );
}