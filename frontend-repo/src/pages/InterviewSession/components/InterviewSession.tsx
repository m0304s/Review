'use client';

import { useEffect, useReducer, useRef, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  startInterview,
  // generateQuestions, // 다음 질문 로직에 필요
  createAnswerAttempt,
  startRecording,
  stopRecording,
} from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import type { Question } from '@/shared/types/interview';
import { motion } from 'framer-motion';
import { Video, Loader, AlertTriangle, Timer, PlayCircle } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useSearchParams } from 'react-router-dom';

interface InterviewSessionProps {
  interviewType: 'TENACITY' | 'JOB' | 'PT';
  sessionId: string;
}

// --- 상태 및 리듀서 재설계 ---
interface InterviewState {
  step: 'ready' | 'starting' | 'answering' | 'submitting' | 'complete' | 'error';
  interviewUuid: string | null;
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  remainingTime: number;
  error: string | null;
  recordingId: string | null;
}

type InterviewAction =
  | { type: 'START_INITIATED' }
  | { type: 'START_SUCCESS'; payload: { interviewUuid: string; question: Question } }
  | { type: 'START_FAILURE'; payload: string }
  | { type: 'NEXT_QUESTION'; payload: Question }
  | { type: 'SUBMIT_INITIATED' }
  | { type: 'NEXT_QUESTION_SUCCESS'; payload: Question }
  | { type: 'SUBMIT_FAILURE'; payload: string }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'TICK' }
  | { type: 'SET_RECORDING_ID'; payload: string | null };

const TOTAL_ANSWER_TIME = 300;

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'START_INITIATED':
      return { ...state, step: 'starting', error: null };
    case 'START_SUCCESS':
      return {
        ...state,
        step: 'answering',
        interviewUuid: action.payload.interviewUuid,
        currentQuestion: action.payload.question,
        currentQuestionIndex: 0,
        remainingTime: TOTAL_ANSWER_TIME,
      };
    case 'START_FAILURE':
      return { ...state, step: 'error', error: action.payload };
    case 'SUBMIT_INITIATED':
      return { ...state, step: 'submitting', error: null };
    case 'NEXT_QUESTION_SUCCESS':
      return {
        ...state,
        step: 'answering',
        currentQuestion: action.payload,
        currentQuestionIndex: state.currentQuestionIndex + 1,
        remainingTime: TOTAL_ANSWER_TIME,
        recordingId: null, // 새 질문에 대한 녹화 ID는 아직 없음
      };
    case 'SUBMIT_FAILURE':
      // 실패했지만 다시 답변할 수 있도록 answering 상태로 복귀
      return { ...state, step: 'answering', error: action.payload };
    case 'COMPLETE_INTERVIEW':
      return { ...state, step: 'complete' };
    case 'TICK':
      if (state.remainingTime > 0) {
        return { ...state, remainingTime: state.remainingTime - 1 };
      }
      return { ...state, step: 'submitting' }; // 시간 다 되면 자동 제출
    case 'SET_RECORDING_ID':
      return { ...state, recordingId: action.payload };
    default:
      return state;
  }
}

const initialState: InterviewState = {
  step: 'ready',
  interviewUuid: null,
  currentQuestion: null,
  currentQuestionIndex: 0,
  remainingTime: TOTAL_ANSWER_TIME,
  error: null,
  recordingId: null,
};

// ... InterviewerPanel ...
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


export default function InterviewSession({ interviewType, sessionId }: InterviewSessionProps) {
  const [searchParams] = useSearchParams();
  const myUserName = useRef('User-' + crypto.randomUUID()).current;
  const { publisher, joinSession, leaveSession } = useOpenVidu(sessionId, myUserName);

  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, currentQuestion, currentQuestionIndex, remainingTime, interviewUuid, error, recordingId } = state;

  // --- API 연동을 위한 useMutation ---
  const { mutate: startInterviewMutation, isPending: isStarting } = useMutation({
    mutationFn: startInterview,
    onSuccess: (data) => {
      const firstQuestion: Question = {
        questionUuid: data.questionUuid,
        question: data.title,
        parentUuid: null, questionNumber: 1, purpose: '', suggestedAnswer: '', userUuid: '',
        interviewUuid: data.interviewUuid,
      };
      dispatch({ type: 'START_SUCCESS', payload: { interviewUuid: data.interviewUuid, question: firstQuestion } });
    },
    onError: (err) => dispatch({ type: 'START_FAILURE', payload: err.message }),
  });

  const { mutate: nextQuestionMutation, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      if (!interviewUuid || !currentQuestion || !recordingId) {
        throw new Error('필수 정보가 없습니다.');
      }
      // 1. 녹화 중지
      await stopRecording(recordingId);
      // 2. 답변 제출
      await submitAnswer({
        interviewUuid,
        questionUuid: currentQuestion.questionUuid,
        recordingId,
      });
      // 3. 다음 질문 생성/요청
      const response = await generateQuestions(interviewUuid);
      return response.nextQuestion;
    },
    onSuccess: (nextQuestion) => {
      if (nextQuestion) {
        dispatch({ type: 'NEXT_QUESTION_SUCCESS', payload: nextQuestion });
      } else {
        // 받을 질문이 없으면 면접 종료
        dispatch({ type: 'COMPLETE_INTERVIEW' });
      }
    },
    onError: (err) => dispatch({ type: 'SUBMIT_FAILURE', payload: err.message }),
  });


  // --- OpenVidu 세션 및 녹화 관리 ---
  useEffect(() => {
    joinSession();
    return () => {
      if (state.recordingId) {
        stopRecording(state.recordingId);
      }
      leaveSession();
    };
  }, [joinSession, leaveSession, state.recordingId]);

  useEffect(() => {
    if (step === 'answering' && interviewUuid && currentQuestion && !recordingId) {
      createAnswerAttempt(currentQuestion.questionUuid)
        .then(attemptData => startRecording(attemptData.sessionId))
        .then(recordingData => {
          dispatch({ type: 'SET_RECORDING_ID', payload: recordingData.id });
        })
        .catch(err => {
          console.error("녹화 시작 실패:", err);
          dispatch({ type: 'SUBMIT_FAILURE', payload: '녹화를 시작하지 못했습니다.' });
        });
    }
  }, [step, interviewUuid, currentQuestion, recordingId]);

  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(timerId);
  }, [step]);

  const handleStartInterview = useCallback(() => {
    dispatch({ type: 'START_INITIATED' });
    const recruitUuid = searchParams.get('recruitUuid');
    if (!recruitUuid) {
      dispatch({ type: 'START_FAILURE', payload: 'Recruit UUID가 없습니다.' });
      return;
    }
    startInterviewMutation({
      recruitUuid,
      interviewType,
      resumeUuid: searchParams.get('resumeUuid') || undefined,
      portfolioUuid: searchParams.get('portfolioUuid') || undefined,
      scriptFileUuid: searchParams.get('scriptFileUuid') || undefined,
    });
  }, [searchParams, startInterviewMutation, interviewType]);

  const handleNextQuestion = () => {
    dispatch({ type: 'SUBMIT_INITIATED' });
    nextQuestionMutation();
  }

  // --- 렌더링 로직 ---

  if (interviewType === 'PT') return <PTInterviewLayout />;
  if (step === 'complete') return <CompletionScreen resultId={sessionId} interviewType={interviewType} />;

  const renderContent = () => {
    if (step === 'ready') {
      return (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">면접을 시작할 준비가 되셨나요?</h2>
          <p className="text-gray-600 mb-8">시작 버튼을 누르면 AI 면접이 시작됩니다.</p>
          <button
            onClick={handleStartInterview}
            disabled={isStarting}
            className="bg-blue-600 text-white h-14 px-10 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center shadow-md mx-auto disabled:bg-gray-400"
          >
            <PlayCircle className="mr-2" /> 면접 시작하기
          </button>
        </div>
      );
    }

    if (step === 'starting' || isStarting || step === 'submitting' || isSubmitting) {
      const message = step === 'submitting' || isSubmitting ? '답변 제출 중...' : '면접 시작 중...';
      return <div className="text-center text-gray-600"><Loader className="w-12 h-12 animate-spin mx-auto mb-4" />{message}</div>;
    }
    if (step === 'error') {
      return <div className="text-center text-red-600"><AlertTriangle className="w-12 h-12 mx-auto mb-4" />오류 발생: {error}</div>;
    }
    if (step === 'answering' && currentQuestion) {
      return (
        <div className="w-full h-full grid md:grid-cols-2 gap-8">
          <div className="flex flex-col">
            <div className="flex-grow bg-black rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              {publisher && (
                <div className="relative w-full h-full">
                  <UserVideo streamManager={publisher} className="absolute inset-0 w-full h-full object-cover" />
                </div>
              )}
            </div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
              <button
                onClick={handleNextQuestion}
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center shadow-md disabled:bg-gray-400"
              >
                <Video className="mr-2" /> 다음 질문으로
              </button>
            </motion.div>
          </div>
          <InterviewerPanel question={currentQuestion.question} time={remainingTime} />
        </div>
      );
    }
    return <div className="text-center text-gray-600">알 수 없는 상태입니다.</div>;
  };

  return (
    <div className="w-full text-gray-800 p-4 md:p-8">
      <header className="w-full max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI 모의면접</h1>
        <p className="text-gray-600">실제 면접과 같이 자세를 바르게 하고, 카메라를 응시하며 답변해주세요.</p>
        {error && <p className="text-red-500 mt-2">에러: {error}</p>}
        <div className="mt-6">
          <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={10} />
        </div>
      </header>
      <main className="flex-grow flex items-center justify-center max-w-6xl mx-auto w-full">
        {renderContent()}
      </main>
    </div>
  );
}
