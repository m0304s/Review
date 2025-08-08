'use client';

import { useEffect, useReducer, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { startRecording } from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import { motion } from 'framer-motion';
import { Video, Loader, AlertTriangle, Timer } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useSearchParams } from 'react-router-dom';
import { connectWebSocket } from '@/hooks/useWebSocket';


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
  | { type: 'TICK' }
  | { type: 'LOAD_QUESTIONS'; payload: ExpandedQ[] };

const TOTAL_ANSWER_TIME = 60;

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  let newState: InterviewState;
  
  switch (action.type) {
    case 'START_INTERVIEW':
      newState = { ...state, questions: action.payload, step: 'answering', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME };
      return newState;
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        newState = { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME };
        return newState;
      }
      newState = { ...state, step: 'complete', resultId: `result-${Date.now()}` };
      return newState;
    case 'COMPLETE_INTERVIEW':
      newState = { ...state, step: 'complete', resultId: `result-${Date.now()}` };
      return newState;
    case 'TICK':
      if (state.remainingTime > 0) {
        newState = { ...state, remainingTime: state.remainingTime - 1 };
        return newState;
      }
      if (state.currentQuestionIndex < state.questions.length - 1) {
        newState = { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, remainingTime: TOTAL_ANSWER_TIME };
        return newState;
      }
      newState = { ...state, step: 'complete', resultId: `result-${Date.now()}` };
      return newState;
    case 'LOAD_QUESTIONS':
      newState = { ...state, questions: action.payload, step: 'answering', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME };
      return newState;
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

  const { session, publisher, subscribers, joinSession, leaveSession } = useOpenVidu(mySessionId, myUserName);
  const wsClientRef = useRef<any>(null);
  // ✅ 세션 초기화 상태 관리
  // const recordingStartedRef = useRef(false);

  // 1) 세션 초기화 - 제거 (질문별 세션 생성에서 처리)
  // useEffect(() => {
  //   // 이미 초기화되었거나 초기화 중이면 리턴
  //   if (sessionInitializedRef.current || isInitializingRef.current) {
  //     return;
  //   }

  //   isInitializingRef.current = true;
  //   sessionInitializedRef.current = true;

  //   const initializeSession = async () => {
  //     try {
  //       await joinSession();
  //     } catch (error) {
  //       console.error('세션 초기화 실패:', error);
  //       // 실패 시 상태 초기화하여 재시도 가능하게 함
  //       sessionInitializedRef.current = false;
  //       isInitializingRef.current = false;
  //     }
  //   };

  //   initializeSession();

  //   // 컴포넌트 언마운트 시에만 정리
  //   return () => {
  //     leaveSession();
  //     sessionInitializedRef.current = false;
  //     isInitializingRef.current = false;
  //   };
  // }, []); // 빈 의존성 배열로 한 번만 실행
  

  // 2) 질문 상태
  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, questions, currentQuestionIndex, remainingTime, resultId } = state;

  const [searchParams] = useSearchParams();
  const storeKey = searchParams.get('storeKey') || '';
  // const interviewUuid = searchParams.get('interviewUuid') || '';

  // 녹화 시작 뮤테이션
  const startRecordingMutation = useMutation({
    mutationFn: (variables: { interviewId: string }) => {
      console.log('=== 녹화 시작 API 호출 ===');
      console.log('전달할 변수:', variables);
      return startRecording(variables.interviewId);
    },
    onSuccess: () => console.log('✅ 녹화 시작 성공'),
    onError: (error: any) => console.error('🔥 녹화 시작 실패', error),
  });

  // 3) 세션스토리지 우선 로딩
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
  
  // 4) 질문이 변경될 때마다 새로운 OpenVidu 세션을 생성합니다.
  useEffect(() => {
    // 유효한 상태인지 확인
    if (questions.length === 0 || step !== 'answering') return;

    const currentQuestion = questions[currentQuestionIndex];
    const questionId = currentQuestion?.id;

    if (!questionId) {
      console.error(`[Error] 질문 ${currentQuestionIndex + 1}의 ID가 없어 세션을 시작할 수 없습니다.`);
      return;
    }

    const newSessionId = questionId.toString();

    // 세션을 관리하는 비동기 함수
    const sessionManager = async () => {
      try {
        // 기존 세션이 있다면 먼저 종료
        if (session) {
          console.log(`[Session] 이전 세션(${session.sessionId})을 종료합니다.`);
          await leaveSession();
        }
        
        // 새 질문 ID로 새 세션에 참여
        console.log(`[Session] 새 세션(${newSessionId}) 참여를 시작합니다.`);
        await joinSession(newSessionId);

      } catch (error) {
        console.error(`[Session] 세션 처리 중 오류가 발생했습니다:`, error);
      }
    };

    sessionManager();

  }, [currentQuestionIndex, questions, step]); // 질문이 바뀌거나, 면접이 시작될 때 실행

  // 5) 세션이 성공적으로 연결되면 녹화를 시작합니다.
  useEffect(() => {
    // publisher가 존재한다는 것은 세션 연결 및 카메라 초기화가 완료되었다는 의미
    if (session && publisher && questions.length > 0) {
      const currentQuestion = questions[currentQuestionIndex];
      const questionId = currentQuestion?.id;
      
      if (questionId) {
        console.log(`[Recording] 세션(${session.sessionId}) 연결 완료. OpenVidu 세션 ID(${session.sessionId})로 녹화를 시작합니다.`);
        startRecordingMutation.mutate({
          interviewId: session.sessionId, // OpenVidu 세션 ID를 interviewId로 전달
        });
      } else {
        console.error(`[Recording] 현재 질문(${currentQuestionIndex + 1})의 ID를 찾을 수 없습니다.`);
      }
    }
  }, [session, publisher, questions, currentQuestionIndex]); // 세션, 퍼블리셔, 질문 목록, 현재 질문 인덱스가 변경될 때 실행

  // WebSocket 연결: 질문이 로드되면 한 번만 연결하고 면접 전체 동안 유지
  useEffect(() => {
    // 질문이 있고 면접이 시작 상태이며 아직 WebSocket이 연결되지 않았을 때만 연결
    if (questions.length > 0 && step === 'answering' && !wsClientRef.current) {
      console.log('🔌 면접 시작 - WebSocket 연결 중...');
      wsClientRef.current = connectWebSocket();
    }

    // 면접 완료 시 WebSocket 연결 해제
    if (step === 'complete' && wsClientRef.current) {
      console.log('🔌 면접 완료 - WebSocket 연결 해제');
      wsClientRef.current.deactivate?.();
      wsClientRef.current = null;
    }

    // 컴포넌트 언마운트 시 WebSocket 연결 해제
    return () => {
      if (wsClientRef.current) {
        console.log('🔌 컴포넌트 언마운트 - WebSocket 연결 해제');
        wsClientRef.current.deactivate?.();
        wsClientRef.current = null;
      }
    };
  }, [questions.length, step]); // OpenVidu 관련 의존성 제거, 질문과 단계에만 의존
  
  // 6) 타이머
  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(timerId);
  }, [step]);

  // 6) PT
  if (interviewType === 'presentation') return <PTInterviewLayout />;
  if (step === 'complete') return <CompletionScreen resultId={resultId} interviewType={interviewType} />;

  const renderContent = () => {
    
    if (step === 'loading') {
      return (
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <div className="text-lg mb-2">면접 준비 중...</div>
          {startRecordingMutation.isPending && (
            <div className="text-sm text-blue-400">녹화 시작 중...</div>
          )}
          {startRecordingMutation.isError && (
            <div className="flex items-center justify-center text-yellow-400 text-sm">
              <AlertTriangle className="w-4 h-4 mr-1" />
              녹화 없이 진행됩니다
              </div>
          )}
        </div>
      );
    }
    if (questions.length === 0) {
      return <div className="flex items-center justify-center text-gray-300">
        <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
        면접 질문이 없습니다.
      </div>;
    }

    const cur = questions[currentQuestionIndex]; // ✅ 여기서 현재 질문 참조

    return (
      <div className="w-full h-full grid md:grid-cols-2 gap-8">
        {/* Left Panel: Camera */}
        <div className="flex flex-col">
          <div className="flex-grow">
            {/* 로컬 카메라 (Publisher) */}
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
                    <div className="flex items-center justify-center text-gray-300">
                      <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
                      카메라 초기화 중...
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* 원격 참가자들 (Subscribers) */}
            {subscribers.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm text-gray-400 mb-2">원격 참가자 ({subscribers.length}명)</h3>
                {subscribers.map((sub, index) => (
                  <div key={sub.stream.streamId} className="relative w-full h-32 mb-2 rounded-lg overflow-hidden border border-white/20 bg-gray-800">
                    <UserVideo streamManager={sub} className="w-full h-full" />
                    <div className="absolute top-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded text-xs">
                      참가자 {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <button
              onClick={() => {
                dispatch({ type: 'NEXT_QUESTION' });
            }}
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
