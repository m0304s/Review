'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInterviewQuestionsAPI } from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import { motion } from 'framer-motion';
import { Video, Loader, AlertTriangle, Timer } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useSearchParams } from 'react-router-dom';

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
  sessionId: string;
}

// ② 상태/리듀서
interface InterviewState {
  step: 'loading' | 'answering' | 'complete';
  questions: ExpandedQ[]; // 전개된 질문 배열
  currentQuestionIndex: number;
  remainingTime: number;
  resultId: string | null;
}

type InterviewAction =
  | { type: 'START_INTERVIEW'; payload: ExpandedQ[] }
  | { type: 'NEXT_QUESTION' }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'TICK' };

const TOTAL_ANSWER_TIME = 60;

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'START_INTERVIEW':
      return { ...state, questions: action.payload, step: 'answering', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME };
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME };
      }
      return { ...state, step: 'complete', resultId: `result-${Date.now()}` };
    case 'COMPLETE_INTERVIEW':
      return { ...state, step: 'complete', resultId: `result-${Date.now()}` };
    case 'TICK':
      if (state.remainingTime > 0) return { ...state, remainingTime: state.remainingTime - 1 };
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME };
      }
      return { ...state, step: 'complete', resultId: `result-${Date.now()}` };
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

export default function InterviewSession({ interviewType, sessionId }: InterviewSessionProps) {
  const mySessionId = sessionId;
  const myUserName = useRef('User-' + crypto.randomUUID()).current;

  const { publisher, subscribers, joinSession, leaveSession } = useOpenVidu(mySessionId, myUserName);

  // ✅ 여기(컴포넌트 본문)로 이동
  const joinedRef = useRef(false);

  // 1) OV join/leave: 마운트 1회
  useEffect(() => {
    if (joinedRef.current) return;   // 두 번째 호출 차단
    joinedRef.current = true;

    joinSession();

    return () => {
      leaveSession();
      joinedRef.current = false;
    };
  }, []);

  // 2) 질문 상태
  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, questions, currentQuestionIndex, remainingTime, resultId } = state;

  const [searchParams] = useSearchParams();
  const storeKey = searchParams.get('storeKey') || '';
  const interviewUuid = searchParams.get('interviewUuid') || '';

  // 3) 세션스토리지 우선 로딩 + 게이팅
  const [storageChecked, setStorageChecked] = useState(false);
  useEffect(() => {
    if (!storeKey) {
      setStorageChecked(true);
      return;
    }
    const raw = sessionStorage.getItem(storeKey);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved?.questions) && saved.questions.length > 0) {
          const expanded = expandQuestions(toFullQs(saved.questions));
          dispatch({ type: 'START_INTERVIEW', payload: expanded });
        }
      } catch {}
    }
    setStorageChecked(true); // ✅ 확인 완료 시점
  }, [storeKey]);

  // 4) 폴백: 저장된 질문이 없을 때만 서버 조회
  const shouldFetch = storageChecked && interviewType !== 'presentation' && questions.length === 0;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['interviewQuestions', interviewUuid],
    queryFn: () => getInterviewQuestionsAPI(interviewType),
    enabled: shouldFetch,
  });

  useEffect(() => {
    if (questions.length === 0 && data?.questions) {
      const expanded = expandQuestions(toFullQs(data.questions));
      dispatch({ type: 'START_INTERVIEW', payload: expanded });
    }
  }, [data, questions.length]);

  // 5) 타이머
  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(timerId);
  }, [step]);

  // 6) PT
  if (interviewType === 'presentation') return <PTInterviewLayout />;
  if (step === 'complete') return <CompletionScreen resultId={resultId} interviewType={interviewType} />;

  const renderContent = () => {
    if (step === 'loading' || isLoading) {
      return (
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          면접 준비 중...
        </div>
      );
    }
    if (isError) {
      return (
        <div className="text-center text-red-400">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
          질문 로딩 실패: {(error as Error).message}
        </div>
      );
    }
    if (questions.length === 0) {
      return <div className="text-center">면접 질문이 없습니다.</div>;
    }

    const cur = questions[currentQuestionIndex]; // ✅ 여기서 현재 질문 참조

    return (
      <div className="w-full h-full grid md:grid-cols-2 gap-8">
        {/* Left Panel: Camera */}
        <div className="flex flex-col">
          <div className="flex-grow">
            {publisher && (
              <div className="relative w-full pb-[56.25%] rounded-lg overflow-hidden shadow-lg border border-white/20">
                <UserVideo streamManager={publisher} className="absolute inset-0 w-full h-full object-cover" />
              </div>
            )}
            {/* 원격 참가자 렌더링 */}
            {subscribers.map((sub) => (
              <div key={sub.stream.streamId} className="relative w-full pb-[56.25%] mt-2 rounded-lg overflow-hidden border border-white/20">
                <UserVideo streamManager={sub} className="absolute inset-0 w-full h-full object-cover" />
              </div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <button
              onClick={() => dispatch({ type: 'NEXT_QUESTION' })}
              className="w-full bg-blue-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <Video className="mr-2" /> 다음 질문으로
            </button>
          </motion.div>
        </div>

        {/* Right Panel: Timer & Question */}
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
    <div className="w-full h-screen bg-gray-900 text-white p-8 flex flex-col">
      <header className="w-full max-w-7xl mx-auto">
        <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={questions.length || 1} />
      </header>
      <main className="flex-grow flex items-center justify-center max-w-7xl mx-auto w-full">{renderContent()}</main>
    </div>
  );
}
