'use client';

import { useEffect, useReducer, useRef, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  startInterview,
  // generateQuestions, // 다음 질문 로직에 필요
  createAnswerAttempt,
  startRecording,
  stopRecording,
  generateQuestions, // generateQuestions import
} from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import type { Question, InterviewSettings } from '@/shared/types/interview';
import { motion } from 'framer-motion';
import { Video, Loader, AlertTriangle, Timer, PlayCircle } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useWebSocket } from '../../../hooks/useWebSocket';

interface InterviewSessionProps {
  settings: InterviewSettings;
}

// --- 상태 및 리듀서 재설계 ---
interface PTState {
  interviewUuid: string;
  questionUuid: string;
  title: string;
  situation: string;
}

interface InterviewState {
  step: 'ready' | 'starting' | 'answering' | 'submitting' | 'complete' | 'error' | 'pt_presenting';
  interviewUuid: string | null;
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  remainingTime: number;
  error: string | null;
  recordingId: string | null;
  ptState: PTState | null; // PT 면접 상태 추가
}

interface Props {
  onTranscript: (data: any) => void;
  onAnalysis: (data: any) => void;
}

type InterviewAction =
  | { type: 'START_INITIATED' }
  | { type: 'SET_INTERVIEW_UUID'; payload: string }
  | { type: 'START_SUCCESS'; payload: { interviewUuid: string; question: Question } }
  | { type: 'START_PT_SUCCESS'; payload: PTState } // PT 면접 시작 액션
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
    case 'SET_INTERVIEW_UUID':
      return { ...state, interviewUuid: action.payload };
    case 'START_SUCCESS':
      return {
        ...state,
        step: 'answering',
        interviewUuid: action.payload.interviewUuid,
        currentQuestion: action.payload.question,
        currentQuestionIndex: 0,
        remainingTime: TOTAL_ANSWER_TIME,
      };
    case 'START_PT_SUCCESS': // PT 면접 상태 처리
      return {
        ...state,
        step: 'pt_presenting',
        interviewUuid: action.payload.interviewUuid,
        ptState: action.payload,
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
  ptState: null, // ptState 초기화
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


export default function InterviewSession({ settings }: InterviewSessionProps) {
  const myUserName = useRef('User-' + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substr(2, 9))).current;
  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, currentQuestion, currentQuestionIndex, remainingTime, interviewUuid, error, recordingId } = state;
  
  // 훅 순서 변경: useReducer 다음에 useOpenVidu 호출
  const { session, publisher, joinSession, joinSessionWithQuestion, leaveSession } = useOpenVidu(interviewUuid || '', myUserName);

  const handleTranscript = useCallback((payload: any) => {
    console.log('📄 [콜백 실행] 전사 결과:', payload);
  }, []);

  const handleAnalysis = useCallback((payload: any) => {
    console.log('💡 [콜백 실행] 분석 결과:', payload);
  }, []);

  useWebSocket(
    interviewUuid,
    handleTranscript,
    handleAnalysis,
  );


  // --- 첫 질문 생성 ---
  const { mutate: generateFirstQuestionMutation, isPending: isGeneratingQuestion } = useMutation({
    mutationFn: generateQuestions,
    onSuccess: async (data, interviewUuid) => {
      if (data.questions && data.questions.length > 0) {
        const firstQuestion = data.questions[0];
        // API 응답 구조를 기존 Question 타입에 맞게 변환
        const questionData: Question = {
          questionUuid: firstQuestion.id,
          question: firstQuestion.question,
          purpose: firstQuestion.intent,
          suggestedAnswer: '', // API에서 제공하지 않음
          userUuid: '', // API에서 제공하지 않음
          interviewUuid: interviewUuid,
          questionNumber: 1,
        };
        
        dispatch({ type: 'START_SUCCESS', payload: { interviewUuid, question: questionData } });
        // 질문을 받은 후 OpenVidu 세션에 참여
        try {
          await joinSessionWithQuestion(firstQuestion.id);
        } catch (error) {
          console.error('OpenVidu 세션 참여 실패:', error);
          dispatch({ type: 'START_FAILURE', payload: '비디오 세션 연결에 실패했습니다.' });
        }
      } else {
        dispatch({ type: 'START_FAILURE', payload: '첫 질문을 받아오지 못했습니다.' });
      }
    },
    onError: (err) => dispatch({ type: 'START_FAILURE', payload: err.message }),
  });

  // --- 면접 시작 (interviewUuid만 받아옴) ---
  const { mutate: startInterviewMutation, isPending: isStarting } = useMutation({
    mutationFn: startInterview,
    onSuccess: (data) => {
      // PT 면접과 일반 면접 분기
      if (settings.interviewType === 'presentation') {
        if (data.interviewUuid && data.questionUuid && data.title && data.situation) {
          dispatch({
            type: 'START_PT_SUCCESS',
            payload: {
              interviewUuid: data.interviewUuid,
              questionUuid: data.questionUuid,
              title: data.title,
              situation: data.situation,
            },
          });
        } else {
          dispatch({ type: 'START_FAILURE', payload: 'PT 면접 정보를 받아오지 못했습니다.' });
        }
      } else {
        // 기존 인성/직무 면접 로직
        dispatch({ type: 'SET_INTERVIEW_UUID', payload: data.interviewUuid });
        generateFirstQuestionMutation(data.interviewUuid);
      }
    },
    onError: (err) => dispatch({ type: 'START_FAILURE', payload: err.message }),
  });

  

  // --- 다음 질문으로 넘어가기 ---
  const { mutate: nextQuestionMutation, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      if (!interviewUuid || !currentQuestion || !recordingId) {
        throw new Error('필수 정보(interviewUuid, currentQuestion, recordingId)가 없습니다.');
      }

      const isLastQuestion = currentQuestionIndex + 1 === settings.questionCount;

      // 1. 녹화 중지 (답변 제출 역할 겸임)
      console.log('[nextQuestionMutation] 1. 녹화 중지를 요청합니다. recordingId:', recordingId);
      await stopRecording(recordingId);
      console.log('[nextQuestionMutation] 1. 녹화 중지 성공.');

      if (isLastQuestion) {
        // 마지막 질문이면 다음 질문을 생성하지 않고 바로 완료 처리
        console.log('[nextQuestionMutation] 마지막 질문입니다. 면접을 완료합니다.');
        dispatch({ type: 'COMPLETE_INTERVIEW' });
        return { questions: [] }; // onSuccess에서 빈 배열로 처리되도록 반환
      } else {
        // 2. 다음 질문 생성
        console.log('[nextQuestionMutation] 2. 다음 질문 생성을 요청합니다. interviewUuid:', interviewUuid);
        const response = await generateQuestions(interviewUuid);
        console.log('[nextQuestionMutation] 2. 다음 질문 생성 성공. Response:', response);
        return response;
      }
    },
    onSuccess: async (data) => {
      if (data.questions && data.questions.length > 0) {
        const nextQuestion = data.questions[0];
        // API 응답 구조를 기존 Question 타입에 맞게 변환
        const questionData: Question = {
          questionUuid: nextQuestion.id,
          question: nextQuestion.question,
          purpose: nextQuestion.intent,
          suggestedAnswer: '', // API에서 제공하지 않음
          userUuid: '', // API에서 제공하지 않음
          interviewUuid: interviewUuid || '',
          questionNumber: currentQuestionIndex + 2, // 다음 질문 번호
        };
        
        dispatch({ type: 'NEXT_QUESTION_SUCCESS', payload: questionData });
        // 새로운 질문으로 넘어갈 때 새로운 OpenVidu 세션에 참여
        try {
          await joinSessionWithQuestion(nextQuestion.id);
        } catch (error) {
          console.error('OpenVidu 세션 참여 실패:', error);
          dispatch({ type: 'SUBMIT_FAILURE', payload: '비디오 세션 연결에 실패했습니다.' });
        }
      } else {
        dispatch({ type: 'COMPLETE_INTERVIEW' });
      }
    },
    onError: (err) => dispatch({ type: 'SUBMIT_FAILURE', payload: err.message }),
  });


  // --- OpenVidu 세션 및 녹화 관리 ---
  useEffect(() => {
    // 컴포넌트 언마운트 시 정리
    return () => {
      if (recordingId) {
        stopRecording(recordingId);
      }
      if (interviewUuid) {
        leaveSession();
      }
    };
  }, []); // 의존성 배열을 비워서 컴포넌트 언마운트 시에만 실행

  // OpenVidu 세션 연결 완료 후 녹화 시작
  useEffect(() => {
    if (session && step === 'answering' && currentQuestion && !recordingId) {
      console.log('OpenVidu 세션 연결 완료, 녹화 시작');
      startRecording(currentQuestion.questionUuid)
        .then(response => {
          const { sessionId, recordingId } = response;
          console.log('녹화 시작 성공:', { sessionId, recordingId });
          dispatch({ type: 'SET_RECORDING_ID', payload: recordingId });
        })
        .catch(err => {
          console.error("녹화 시작 실패:", err);
          dispatch({ type: 'SUBMIT_FAILURE', payload: '녹화를 시작하지 못했습니다.' });
        });
    }
  }, [session]); // session만 의존성으로 설정


  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(timerId);
  }, [step]);

  const handleStartInterview = useCallback(() => {
    dispatch({ type: 'START_INITIATED' });
    const typeMap: { [key: string]: string } = {
      'tech': 'JOB',
      'presentation': 'PT',
      'behavioral': 'TENACITY',
    };
    const backendInterviewType = typeMap[settings.interviewType] || 'JOB';

    // resumeUuid가 필수이므로 값이 있는지 확인합니다.
    if (!settings.resumeUuid) {
      console.error('resumeUuid가 없습니다. 이력서를 업로드하거나 선택해주세요.');
      dispatch({ type: 'START_FAILURE', payload: '이력서가 필요합니다. 이력서를 업로드하거나 선택해주세요.' });
      return;
    }

    // API로 전송할 payload 객체를 구성합니다.
    const payload: {
      recruitUuid: string;
      interviewType: string;
      resumeUuid: string;
      portfolioUuid?: string;
      scriptFileUuid?: string;
    } = {
      recruitUuid: settings.recruitUuid,
      interviewType: backendInterviewType,
      resumeUuid: settings.resumeUuid,
    };

    // 파일을 선택했을 때만 해당 필드를 추가합니다.
    if (settings.portfolioUuid) {
      payload.portfolioUuid = settings.portfolioUuid;
    }
    if (settings.scriptFileUuid) {
      payload.scriptFileUuid = settings.scriptFileUuid;
    }

    console.log('=== Settings 객체 확인 ===');
    console.log('전체 settings:', settings);
    console.log('resumeUuid:', settings.resumeUuid);
    console.log('portfolioUuid:', settings.portfolioUuid);
    console.log('scriptFileUuid:', settings.scriptFileUuid);
    console.log('면접 시작 요청 데이터:', payload);
    startInterviewMutation(payload);
  }, [settings, startInterviewMutation]);

  const handleNextQuestion = () => {
    dispatch({ type: 'SUBMIT_INITIATED' });
    nextQuestionMutation();
  }

  // --- 렌더링 로직 ---

  if (step === 'pt_presenting' && state.ptState) {
    return (
      <PTInterviewLayout
        interviewUuid={state.ptState.interviewUuid}
        questionUuid={state.ptState.questionUuid}
        title={state.ptState.title}
        situation={state.ptState.situation}
        onComplete={() => dispatch({ type: 'COMPLETE_INTERVIEW' })}
      />
    );
  }

  if (step === 'complete') return <CompletionScreen resultId={interviewUuid} interviewType={settings.interviewType} />;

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

    if (step === 'starting' || isStarting || isGeneratingQuestion || step === 'submitting' || isSubmitting) {
      let message = '처리 중...';
      if (isStarting) message = '면접 세션 생성 중...';
      if (isGeneratingQuestion) message = '첫 질문 생성 중...';
      if (step === 'submitting' || isSubmitting) message = '답변 제출 중...';
      
      return <div className="text-center text-gray-600"><Loader className="w-12 h-12 animate-spin mx-auto mb-4" />{message}</div>;
    }
    if (step === 'error') {
      return <div className="text-center text-red-600"><AlertTriangle className="w-12 h-12 mx-auto mb-4" />오류 발생: {error}</div>;
    }
    if (step === 'answering' && currentQuestion) {
      const isLastQuestion = currentQuestionIndex + 1 === settings.questionCount;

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
                disabled={isSubmitting || !recordingId} // 녹화 준비 중일 때도 비활성화
                className={`w-full text-white h-14 rounded-lg text-lg font-semibold transition-colors flex items-center justify-center shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed ${
                  isLastQuestion
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? (
                  <><Loader className="mr-2 h-5 w-5 animate-spin" /> 답변 제출 중...</>
                ) : !recordingId ? (
                  <><Loader className="mr-2 h-5 w-5 animate-spin" /> 녹화 준비 중...</>
                ) : (
                  <><Video className="mr-2 h-5 w-5" /> {isLastQuestion ? '면접 완료하기' : '다음 질문으로'}</>
                )}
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
          <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={settings.questionCount} />
        </div>
      </header>
      <main className="flex-grow flex items-center justify-center max-w-6xl mx-auto w-full">
        {renderContent()}
      </main>
    </div>
  );
}
