'use client';

import { useEffect, useReducer } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInterviewQuestionsAPI } from '@/api/interview';
import ProgressBar from './ProgressBar';
import QuestionCard from './QuestionCard';
import VideoRecorder from './VideoRecorder';
import FeedbackDisplay from './FeedbackDisplay';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout'; // PT 면접 레이아웃 import
import type { InterviewData } from '@/types/interview';

// 상태(State) 정의
interface InterviewState {
  step: 'prepare' | 'answer' | 'feedback' | 'complete';
  questions: InterviewData['questions'];
  currentQuestionIndex: number;
  countdown: number | null;
}

// 액션(Action) 정의
type InterviewAction =
  | { type: 'SET_QUESTIONS'; payload: InterviewData['questions'] }
  | { type: 'START_COUNTDOWN' }
  | { type: 'DECREMENT_COUNTDOWN' }
  | { type: 'START_ANSWER' }
  | { type: 'ANSWER_COMPLETE' }
  | { type: 'NEXT_QUESTION' }
  | { type: 'RETRY_QUESTION' };

// 리듀서(Reducer) 함수: 상태 변경 로직
function interviewReducer(
  state: InterviewState,
  action: InterviewAction,
): InterviewState {
  switch (action.type) {
    case 'SET_QUESTIONS':
      return { ...state, questions: action.payload, step: 'prepare' };
    case 'START_COUNTDOWN':
      return { ...state, step: 'prepare', countdown: 3 };
    case 'DECREMENT_COUNTDOWN':
      return {
        ...state,
        countdown: state.countdown !== null ? state.countdown - 1 : null,
      };
    case 'START_ANSWER':
      return { ...state, step: 'answer', countdown: null };
    case 'ANSWER_COMPLETE':
      return { ...state, step: 'feedback' };
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return {
          ...state,
          currentQuestionIndex: state.currentQuestionIndex + 1,
          step: 'prepare',
          countdown: 3,
        };
      }
      return { ...state, step: 'complete' };
    case 'RETRY_QUESTION':
      return { ...state, step: 'prepare', countdown: 3 };
    default:
      return state;
  }
}

const initialState: InterviewState = {
  step: 'prepare',
  questions: [],
  currentQuestionIndex: 0,
  countdown: 3,
};

export default function InterviewSession({
  interviewType,
}: {
  interviewType: string;
}) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, questions, currentQuestionIndex, countdown } = state;

  // 1. useQuery로 면접 질문 데이터 가져오기
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['interviewQuestions', interviewType],
    queryFn: () => getInterviewQuestionsAPI(interviewType),
    // PT 면접 유형은 이 쿼리를 사용하지 않으므로 비활성화합니다.
    enabled: interviewType !== 'presentation',
  });

  // 2. 데이터 로딩이 성공하면 reducer 상태에 질문 목록 저장
  useEffect(() => {
    if (data) {
      dispatch({ type: 'SET_QUESTIONS', payload: data.questions });
    }
  }, [data]);

  // 3. 카운트다운 로직
  useEffect(() => {
    // PT 면접이거나, 질문이 아직 로드되지 않았거나, 이미 답변 단계로 넘어갔으면 카운트다운을 실행하지 않습니다.
    if (
      interviewType === 'presentation' ||
      questions.length === 0 ||
      step !== 'prepare'
    ) {
      return;
    }

    // 카운트다운 시작
    if (countdown === null) {
      dispatch({ type: 'START_COUNTDOWN' });
      return;
    }

    if (countdown === 0) {
      dispatch({ type: 'START_ANSWER' });
    } else {
      const timer = setTimeout(
        () => dispatch({ type: 'DECREMENT_COUNTDOWN' }),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [step, countdown, questions.length, interviewType]); // questions.length를 의존성에 추가

  // --- 렌더링 로직 ---

  // PT 면접 유형일 경우, 별도의 레이아웃을 렌더링합니다.
  if (interviewType === 'presentation') {
    return <PTInterviewLayout />;
  }

  if (isLoading) {
    return (
      <div className="text-center p-10">면접 질문을 불러오는 중입니다...</div>
    );
  }

  if (isError) {
    return (
      <div className="text-center p-10 bg-red-50 text-red-600">
        오류: {error.message}
      </div>
    );
  }

  if (step === 'complete') {
    return <CompletionScreen />;
  }

  if (questions.length === 0) {
    return <div className="text-center p-10">면접을 준비 중입니다...</div>;
  }

  const currentQuestionData = questions[currentQuestionIndex];

  return (
    <main
      className="p-8 flex flex-col items-center"
      style={{ height: 'calc(100vh - 64px)' }}
    >
      <div className="w-full max-w-4xl">
        <ProgressBar
          currentStep={currentQuestionIndex + 1}
          totalSteps={questions.length}
        />
      </div>
      <div className="flex-grow flex items-center justify-center w-full max-w-4xl">
        {step === 'prepare' && (
          <QuestionCard
            question={currentQuestionData.question}
            countdown={countdown}
          />
        )}
        {step === 'answer' && (
          <VideoRecorder onStop={() => dispatch({ type: 'ANSWER_COMPLETE' })} />
        )}
        {step === 'feedback' && (
          <FeedbackDisplay
            question={currentQuestionData.question}
            userAnswer={currentQuestionData.userAnswer || ''}
            feedback={currentQuestionData.feedback || ''}
            onNext={() => dispatch({ type: 'NEXT_QUESTION' })}
            onRetry={() => dispatch({ type: 'RETRY_QUESTION' })}
          />
        )}
      </div>
    </main>
  );
}
