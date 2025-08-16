'use client';

import { useEffect, useReducer, useRef, useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
// stopRecording 임포트 추가
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import SetFeedbackModal from './SetFeedbackModal';

import { motion } from 'framer-motion';
import { Video, Loader, Timer } from 'lucide-react';
import UserVideo from './UserVideo';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
// import Modal from '@/shared/components/Modal';
import Button from '@/shared/components/Button';
import { useWebSocketStore } from '@/shared/store/websocketStore';
import apiClient from '@/shared/api/client';
import { getFeedbackAPI } from '@/shared/api/results';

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
  initialAttemptIds?: string[];
}

// ② 상태/리듀서
interface InterviewState {
  step: 'loading' | 'preparing' | 'answering' | 'complete';
  questions: ExpandedQ[]; // 전개된 질문 배열
  currentQuestionIndex: number;
  remainingTime: number;
  resultId: string | null;
  currentRecordingId: string | null; // ✅ 현재 녹화 ID 추가
}

type InterviewAction =
  | { type: 'START_INTERVIEW'; payload: ExpandedQ[] }
  | { type: 'START_ANSWERING' }
  | { type: 'NEXT_QUESTION' }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'COMPLETE' }
  | { type: 'TICK' }
  | { type: 'LOAD_QUESTIONS'; payload: ExpandedQ[] }
  | { type: 'ADD_QUESTIONS'; payload: ExpandedQ[] } // ✅ 새로운 질문 추가 액션
  | { type: 'SET_RECORDING_ID'; payload: string | null } // ✅ 액션 타입 추가
  | { type: 'SET_RESULT_ID'; payload: string | null }
  | { type: 'SET_QUESTION_INDEX'; payload: number };

const TOTAL_ANSWER_TIME = 60;

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'START_INTERVIEW':
      return { ...state, questions: action.payload, step: 'preparing', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
    case 'START_ANSWERING':
      return { ...state, step: 'answering' };
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, step: 'preparing', remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
      }
      // 마지막 질문이면 complete로 이동 (세트 피드백은 별도 로직에서 처리)
      return { ...state, step: 'complete', currentRecordingId: null };
    case 'COMPLETE_INTERVIEW':
      return { ...state, step: 'complete', currentRecordingId: null };
    case 'COMPLETE':
      return { ...state, step: 'complete', currentRecordingId: null };
    case 'TICK':
      if (state.remainingTime > 0) {
        return { ...state, remainingTime: state.remainingTime - 1 };
      }
      // 시간이 다 되면 자동으로 다음 질문으로 (녹화 중지 로직은 핸들러에서 처리 필요)
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, step: 'preparing', remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
      }
      return { ...state, step: 'complete', currentRecordingId: null };
    case 'LOAD_QUESTIONS':
      return { ...state, questions: action.payload, step: 'preparing', currentQuestionIndex: 0, remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
    case 'ADD_QUESTIONS': // ✅ 새로운 질문 추가 케이스
      return { ...state, questions: [...state.questions, ...action.payload] };
    case 'SET_RECORDING_ID': // ✅ 리듀서 로직 추가
      return { ...state, currentRecordingId: action.payload };
    case 'SET_RESULT_ID':
      return { ...state, resultId: action.payload };
    case 'SET_QUESTION_INDEX':
      return { ...state, currentQuestionIndex: action.payload, step: 'preparing', remainingTime: TOTAL_ANSWER_TIME, currentRecordingId: null };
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

export default function InterviewSession({ interviewType, sessionId, initialAttemptIds }: InterviewSessionProps) {
  const mySessionId = sessionId;
  const myUserName = useRef('User-' + crypto.randomUUID()).current;
  const navigate = useNavigate();
  const location = useLocation();
  const [interviewUuid, setInterviewUuid] = useState<string | null>(null);
  const [answerAttemptIds, setAnswerAttemptIds] = useState<string[]>([]); // WebSocket에서 받은 answerAttemptId들
  const [recordingStarted, setRecordingStarted] = useState<{[key: string]: boolean}>({}); // 각 세션별 녹화 시작 여부 추적
  
  // 세트별 answerAttemptId 관리
  const [setAnswerAttempts, setSetAnswerAttempts] = useState<{[setIndex: number]: string[]}>({});
  const [showSetFeedback, setShowSetFeedback] = useState<number | null>(null); // 피드백을 보여줄 세트 인덱스

  const { session, publisher, subscribers, joinSession, leaveSession } = useOpenVidu(mySessionId, myUserName);
  const { 
    connect: connectWebSocket, 
    startInterview, 
    completeQuestion
    // endInterview
  } = useWebSocketStore();

  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { step, questions, currentQuestionIndex, remainingTime, resultId, currentRecordingId } = state;


  const [searchParams] = useSearchParams();
  const storeKey = searchParams.get('storeKey') || '';
  const interviewUuidParam = searchParams.get('interviewUuid');
  const shouldGenerateNext = searchParams.get('generateNext') === '1';
  const isRetryMode = Array.isArray(initialAttemptIds) && initialAttemptIds.length > 0;
  const generatedNextRef = useRef(false);
  const generateInFlightRef = useRef(false);
  const [totalSets, setTotalSets] = useState<number>(3);
  const [retrySetIndex, setRetrySetIndex] = useState<number | null>(null);

  // 재시도 진입 시 전달된 attemptIds 로그 (필요 시 추후 로직에 활용)
  useEffect(() => {
    if (initialAttemptIds && initialAttemptIds.length > 0) {
      console.log('🔁 재시도 진입 - 전달된 attemptIds:', initialAttemptIds);
    } else {
      // 리트라이 모드가 아니면 retrySetIndex 초기화
      setRetrySetIndex(null);
    }
  }, [initialAttemptIds]);

  // 재시도 모드인 경우, SessionStorage의 원본 질문 데이터를 사용하여 질문 리스트 생성 후 answering 상태로 진입
  useEffect(() => {
    if (!isRetryMode) return;
    if (questions.length > 0 || step === 'answering') return;
    if (!storeKey) return;

    try {
      // SessionStorage에서 원본 질문 데이터 로드
      const raw = sessionStorage.getItem(storeKey);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved?.questions) && saved.questions.length > 0) {
          console.log('🔄 리트라이: SessionStorage에서 원본 질문 데이터 로드');
          
          // 원본 질문 데이터를 ExpandedQ 형태로 변환
          const expanded = expandQuestions(toFullQs(saved.questions));
          
          // 리트라이할 세트의 질문만 필터링 (retrySetIndex에 따라 동적 선택)
          const targetSetIndex = retrySetIndex ?? 0; // fallback to first set
          let startQuestionIndex = targetSetIndex * 3;
          let endQuestionIndex = startQuestionIndex + 3;
          
          // 세트 인덱스 경계 조건 검증 (최대 5세트)
          const maxSets = Math.ceil(expanded.length / 3);
          if (targetSetIndex >= maxSets) {
            console.error(`🔄 리트라이 에러: 세트 ${targetSetIndex + 1}이 존재하지 않음 (최대 세트: ${maxSets})`);
            console.warn('🔄 피드백 기반 로직으로 fallback');
            loadQuestionsFromFeedback();
            return;
          }
          
          // 질문 범위 경계 조건 검증 및 자동 조정
          if (endQuestionIndex > expanded.length) {
            console.warn(`🔄 세트 ${targetSetIndex + 1}의 질문 범위 조정 필요 (요청: ${endQuestionIndex}, 실제: ${expanded.length})`);
            endQuestionIndex = expanded.length;
            startQuestionIndex = Math.max(0, endQuestionIndex - 3);
            console.log(`🔄 범위 자동 조정: ${startQuestionIndex}-${endQuestionIndex - 1}`);
          }
          
          // initialAttemptIds 배열 길이 검증 (리트라이 모드에서는 변경되지 않는 원본 배열 사용)
          if (endQuestionIndex > initialAttemptIds!.length) {
            console.error(`🔄 리트라이 에러: initialAttemptIds 배열 길이 부족 (필요: ${endQuestionIndex}, 실제: ${initialAttemptIds!.length})`);
            console.warn('🔄 피드백 기반 로직으로 fallback');
            loadQuestionsFromFeedback();
            return;
          }
          
          // 해당 세트에 해당하는 initialAttemptIds 추출 (중요: 리트라이 시에는 원본 attemptIds 사용)
          const availableAttemptIds = initialAttemptIds!.slice(startQuestionIndex, endQuestionIndex);
          
          console.log(`🔄 리트라이 데이터 검증:`);
          console.log(`  - 대상 세트: ${targetSetIndex + 1}`);
          console.log(`  - 질문 범위: ${startQuestionIndex}-${endQuestionIndex - 1}`);
          console.log(`  - 추출된 attemptIds:`, availableAttemptIds);
          console.log(`  - initialAttemptIds 전체:`, initialAttemptIds!);
          
          // attemptIds 길이 검증
          if (availableAttemptIds.length < 3) {
            console.error(`🔄 리트라이 에러: 세트 ${targetSetIndex + 1}의 attemptIds 부족 (필요: 3개, 실제: ${availableAttemptIds.length}개)`);
            console.warn('🔄 피드백 기반 로직으로 fallback');
            loadQuestionsFromFeedback();
            return;
          }
          
          console.log(`🔄 리트라이 대상: 세트 ${targetSetIndex + 1} (질문 인덱스 ${startQuestionIndex}-${endQuestionIndex - 1})`);
          console.log(`🔄 해당 세트 attemptIds:`, availableAttemptIds);
          
          const retryQuestions = expanded.slice(startQuestionIndex, endQuestionIndex).map((expandedQ, idx) => ({
            ...expandedQ,
            id: availableAttemptIds[idx], // 해당 세트의 올바른 attemptId로 교체하여 녹화 연동
          }));
          
          console.log('🔄 리트라이 질문 구성:', retryQuestions);
          dispatch({ type: 'LOAD_QUESTIONS', payload: retryQuestions });
        } else {
          console.warn('🔄 리트라이: SessionStorage에 질문 데이터 없음, 피드백에서 로드 시도');
          // fallback: 기존 피드백 기반 로직
          loadQuestionsFromFeedback();
        }
      } else {
        console.warn('🔄 리트라이: SessionStorage 데이터 없음, 피드백에서 로드 시도');
        // fallback: 기존 피드백 기반 로직
        loadQuestionsFromFeedback();
      }
    } catch (e) {
      console.error('🔄 리트라이: SessionStorage 로드 실패, 피드백에서 로드 시도:', e);
      // fallback: 기존 피드백 기반 로직
      loadQuestionsFromFeedback();
    }

    // 피드백에서 질문을 로드하는 fallback 함수 (에러 복구 강화)
    async function loadQuestionsFromFeedback() {
      try {
        // 리트라이 세트에 맞는 targetIds 계산
        const currentRetrySetIndex = retrySetIndex ?? 0;
        const startIndex = currentRetrySetIndex * 3;
        const endIndex = startIndex + 3;
        
        // initialAttemptIds 범위 검증
        if (endIndex > initialAttemptIds!.length) {
          console.error(`🔄 Fallback 에러: attemptIds 범위 초과 (요청: ${endIndex}, 실제: ${initialAttemptIds!.length})`);
          // 최후의 수단: 첫 3개 사용
          const fallbackIds = initialAttemptIds!.slice(0, Math.min(3, initialAttemptIds!.length));
          const fallbackItems: ExpandedQ[] = fallbackIds.map((id, idx) => ({
            id,
            question: `${idx === 0 ? '본질문' : `꼬리질문 ${idx}`} (비상 복구)`,
            kind: idx === 0 ? 'main' : 'follow',
            parentId: idx === 0 ? undefined : fallbackIds[0],
            followIndex: idx === 0 ? undefined : idx,
          }));
          dispatch({ type: 'LOAD_QUESTIONS', payload: fallbackItems });
          return;
        }
        
        const targetIds = initialAttemptIds!.slice(startIndex, endIndex);
        console.log(`🔄 Fallback: 세트 ${currentRetrySetIndex + 1} 피드백 로드 시도`, targetIds);
        
        const feedbacks = await Promise.all(
          targetIds.map(async (id, idx) => {
            try {
              const res: any = await getFeedbackAPI(id);
              return res?.result || res;
            } catch (e) {
              console.warn(`피드백 로드 실패 (${idx + 1}/3):`, id, e);
              return null;
            }
          })
        );

        const items: ExpandedQ[] = targetIds.map((id, idx) => ({
          id,
          question: feedbacks[idx]?.question || feedbacks[idx]?.title || 
                   (idx === 0 ? `본질문 ${currentRetrySetIndex + 1} (재시도)` : `꼬리질문 ${startIndex + idx} (재시도)`),
          kind: idx === 0 ? 'main' : 'follow',
          parentId: idx === 0 ? undefined : targetIds[0],
          followIndex: idx === 0 ? undefined : idx,
        }));
        
        console.log(`🔄 Fallback 완료: 세트 ${currentRetrySetIndex + 1}`, items);
        dispatch({ type: 'LOAD_QUESTIONS', payload: items });
      } catch (e) {
        console.error('🔄 Fallback 완전 실패:', e);
        // 최최후의 수단: 기본 placeholder
        const emergencyItems: ExpandedQ[] = [
          { id: 'emergency-1', question: '면접 질문을 불러오는 중 오류가 발생했습니다.', kind: 'main' },
          { id: 'emergency-2', question: '잠시 후 다시 시도해주세요.', kind: 'follow', parentId: 'emergency-1', followIndex: 1 },
          { id: 'emergency-3', question: '문제가 지속되면 관리자에게 문의하세요.', kind: 'follow', parentId: 'emergency-1', followIndex: 2 },
        ];
        dispatch({ type: 'LOAD_QUESTIONS', payload: emergencyItems });
      }
    }
  }, [isRetryMode, initialAttemptIds, questions.length, step, storeKey]);
  
  // retrySetIndex 변경 시에만 리트라이 질문 로딩 (무한 루프 방지)
  useEffect(() => {
    if (!isRetryMode || retrySetIndex === null) return;
    if (questions.length > 0) return; // 이미 질문이 로드되었으면 스킵
    
    console.log(`🔄 retrySetIndex 변경으로 질문 재로딩: 세트 ${retrySetIndex + 1}`);
    // 여기서는 별도 로직 없이 위의 useEffect가 처리하도록 함
  }, [isRetryMode, retrySetIndex, questions.length]);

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
    onSuccess: (data: any) => {
      console.log('✅ 녹화 중지 성공');
      const interviewUuid =
        data?.interviewUuid || data?.result?.interviewUuid || data?.data?.interviewUuid;
      if (interviewUuid) {
        dispatch({ type: 'SET_RESULT_ID', payload: interviewUuid });
      }
      
      // WebSocket 스토어에 질문 완료 알림
      completeQuestion();
    },
    onError: (error: any) => console.error('🔥 녹화 중지 실패', error),
  });

  // 페이지 이탈 시 녹화 중지 처리
  const recordingIdRef = useRef<string | null>(null);
  
  // currentRecordingId 변경 시 ref 업데이트
  useEffect(() => {
    recordingIdRef.current = currentRecordingId;
  }, [currentRecordingId]);
  
  useEffect(() => {
    // 마운트 시점에만 실행, cleanup에서만 녹화 중지
    return () => {
      // 컴포넌트 언마운트 시에만 녹화 중지 (실제 페이지 이탈)
      if (recordingIdRef.current) {
        console.log('🎬 페이지 이탈로 인한 녹화 종료');
        
        // sendBeacon으로 안전한 전송
        if (navigator.sendBeacon) {
          const data = new Blob([JSON.stringify({ recordingId: recordingIdRef.current })], {
            type: 'application/json'
          });
          navigator.sendBeacon('/api/recordings/stop', data);
        }
      }
    };
  }, []); // 빈 의존성 배열로 마운트/언마운트 시에만 실행

  // 세션스토리지 우선 로딩
  useEffect(() => {
    if (!storeKey) return;
    const raw = sessionStorage.getItem(storeKey);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        if (saved?.interviewUuid) {
          setInterviewUuid(saved.interviewUuid);
          // 결과 화면 버튼 활성화를 위해 미리 resultId에 주입
          dispatch({ type: 'SET_RESULT_ID', payload: saved.interviewUuid });
        }
        // 저장된 총 세트 수가 있으면 countParam 대체용으로 활용
        if (typeof saved?.totalInterviewSets === 'number' && saved.totalInterviewSets > 0) {
          console.log('🧭 저장된 totalInterviewSets 복원:', saved.totalInterviewSets);
          setTotalSets(saved.totalInterviewSets);
        }
        if (Array.isArray(saved?.questions) && saved.questions.length > 0) {
          const expanded = expandQuestions(toFullQs(saved.questions));
          dispatch({ type: 'LOAD_QUESTIONS', payload: expanded });
        }
      } catch (error) {
        console.error('세션스토리지 파싱 에러:', error);
      }
    }
  }, [storeKey, dispatch]);

  // URL 파라미터로 전달된 interviewUuid도 보조적으로 반영
  useEffect(() => {
    if (interviewUuidParam && !interviewUuid) {
      setInterviewUuid(interviewUuidParam);
      dispatch({ type: 'SET_RESULT_ID', payload: interviewUuidParam });
    }
  }, [interviewUuidParam, interviewUuid]);

  // URL에서 count 파라미터 추출 (count = 사용자가 설정한 InterviewSet 수)
  const countParam = searchParams.get('count');
  useEffect(() => {
    const parsed = countParam ? parseInt(countParam) : NaN;
    if (!Number.isNaN(parsed) && parsed > 0) {
      setTotalSets(prev => (prev == null ? parsed : prev));
    }
  }, [countParam]);

  // 유효한 총 세트 수 산출
  const parsedCount = countParam ? parseInt(countParam) : NaN;
  const effectiveTotalSets = !Number.isNaN(parsedCount) && parsedCount > 0 ? parsedCount : totalSets;

  // 세션 진입 시 generateNext=1 이면 다음 질문 세트를 생성해서 로드
  useEffect(() => {
    if (!shouldGenerateNext) return;
    if (!interviewUuidParam) return;
    if (generatedNextRef.current || generateInFlightRef.current) return;
    (async () => {
      try {
        generateInFlightRef.current = true;
        console.log('>>> [Session] generateNext 감지 - 다음 질문 세트 생성 및 로드 시작');
        const response = await apiClient.post(
          '/api/interview/generateQuestions',
          { interviewUuid: interviewUuidParam },
          {
            withCredentials: true,
            timeout: 60000,
            headers: { 'Content-Type': 'application/json' },
          }
        );
        const responseData = (response as any)?.data || response;
        const newQuestions = responseData?.questions || responseData?.result?.questions || [];
        const expandedNewQuestions = expandQuestions(toFullQs(newQuestions));
        console.log(`>>> [Session] 새 질문 세트 로드: ${expandedNewQuestions.length}개`);
        dispatch({ type: 'LOAD_QUESTIONS', payload: expandedNewQuestions });
        generatedNextRef.current = true;

        // URL에서 generateNext 파라미터 제거하여 재실행 방지
        const params = new URLSearchParams(location.search);
        params.delete('generateNext');
        navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
      } catch (error) {
        console.error('>>> [Session] generateNext 처리 실패:', error);
        alert('다음 질문 세트를 불러오는 중 오류가 발생했습니다.');
      } finally {
        generateInFlightRef.current = false;
      }
    })();
  }, [shouldGenerateNext, interviewUuidParam, location.pathname, location.search, navigate]);

  // 피드백 페이지로 이동하는 함수
  const navigateToFeedbackPage = (recordingIds: string[], targetSet?: number) => {
    if (!resultId || recordingIds.length === 0) {
      console.warn('⚠️ resultId 또는 recordingIds가 없어서 피드백 페이지로 이동할 수 없습니다.');
      return;
    }

    // 대상 세트 결정 (파라미터로 받거나 현재 세트 계산)
    const setIndex = targetSet !== undefined ? targetSet : Math.floor(currentQuestionIndex / 3);
    
    // 해당 세트의 모든 답변 ID를 가져와서 전달 (이미 수집된 것들)
    const setAnswerIds = setAnswerAttempts[setIndex] || recordingIds;
    
    // 3개 질문 모두를 위한 자리 확보 (빈 자리는 나중에 채워질 예정)
    const paddedAnswerIds = [...setAnswerIds];
    while (paddedAnswerIds.length < 3) {
      paddedAnswerIds.push(''); // 빈 ID로 자리 확보
    }
    
    // 빈 문자열 제거하고 실제 ID만 전달
    const validAnswerIds = paddedAnswerIds.filter(id => id.trim() !== '');

    const attemptIdsParam = validAnswerIds.join(',');
    const setCount = effectiveTotalSets; // 전체 세트 수
    const targetUrl = `/results/${resultId}/feedback?step=2&attemptIds=${attemptIdsParam}&count=${setCount}&setIndex=${setIndex}`;
    
    console.log('🔗 피드백 페이지로 이동:', {
      setIndex,
      recordingIds,
      setAnswerIds,
      validAnswerIds,
      targetUrl
    });
    navigate(targetUrl);
  };

  // WebSocket에서 분석 결과를 받았을 때 answerAttemptId 수집 (useCallback으로 안정적인 참조 보장)
  const handleAnalysisResult = useCallback((answerAttemptId: string) => {
    console.log('📊 answerAttemptId 수집:', answerAttemptId);
    
    // 전체 answerAttemptIds 업데이트
    setAnswerAttemptIds(prev => {
      const newIds = !prev.includes(answerAttemptId) ? [...prev, answerAttemptId] : prev;
      console.log('📊 현재 수집된 answerAttemptIds:', newIds);
      console.log(`📊 수집 진행률: ${newIds.length}/${effectiveTotalSets * 3} (${Math.round(newIds.length / (effectiveTotalSets * 3) * 100)}%)`);
      return newIds;
    });
    
    // 세트별 answerAttemptIds 업데이트 - 실시간으로 세트 번호를 계산하지 않고 순차적으로 처리
    setSetAnswerAttempts(prev => {
      // 현재까지 모든 세트의 answerAttemptId 총 개수 계산
      const totalCollected = Object.values(prev).reduce((sum, arr) => sum + arr.length, 0);
      
      // 새로운 answerAttemptId가 어느 세트에 속하는지 계산
      const targetSet = Math.floor(totalCollected / 3);
      
                console.log(`📊 분석 결과 추가: InterviewSet ${targetSet + 1}, 총 수집된 수: ${totalCollected + 1}/${effectiveTotalSets * 3}`);
      
      const currentSetAttempts = prev[targetSet] || [];
      if (!currentSetAttempts.includes(answerAttemptId)) {
        const newSetAttempts = [...currentSetAttempts, answerAttemptId];
        console.log(`📊 세트 ${targetSet} answerAttemptIds:`, newSetAttempts);
        
        // 첫 번째 피드백이 도착하면 기록 (3개 질문 모두 완료 후에만 페이지 이동)
        if (newSetAttempts.length === 1) {
          console.log(`🎯 InterviewSet ${targetSet + 1} 첫 번째 피드백 도착!`);
          
          // 현재 세트의 모든 질문이 완료되었는지 확인
          const currentSet = Math.floor(currentQuestionIndex / 3);
          const isCurrentSetComplete = currentQuestionIndex >= (currentSet + 1) * 3 - 1;
          const isQuestionInProgress = step === 'answering';
          
          // 질문 완료 + 세트 완료 상태이거나, 모달 대기 중인 경우 즉시 이동
          if ((!isQuestionInProgress && isCurrentSetComplete) || showSetFeedback === targetSet) {
            if (showSetFeedback === targetSet) {
              console.log('🚀 모달 대기 중 첫 번째 피드백 도착 - 피드백 페이지로 즉시 이동');
              setShowSetFeedback(null); // 모달 닫기
            } else {
              console.log('✅ 현재 세트 모든 질문 완료됨 - 피드백 페이지로 이동');
            }
            navigateToFeedbackPage(newSetAttempts);
          } else {
            console.log('⏳ 아직 세트 질문 진행 중 - 피드백 페이지 이동 지연');
            console.log(`  - 질문 진행 상태: ${step}, 현재 질문: ${currentQuestionIndex}, 세트 완료 필요: ${(currentSet + 1) * 3 - 1}`);
          }
        }
        // 추가 피드백 도착 로깅 (페이지에서 실시간 업데이트됨)
        else {
          console.log(`📊 InterviewSet ${targetSet + 1} 피드백 ${newSetAttempts.length}/3 수집됨`);
          if (newSetAttempts.length === 3) {
            console.log(`🎉 InterviewSet ${targetSet + 1} 모든 피드백 완료!`);
          }
        }
        
        return {
          ...prev,
          [targetSet]: newSetAttempts
        };
      }
      return prev;
    });
  }, [totalSets]);

  // WebSocket 연결: 질문이 로드되면 면접 시작 전에 연결하고 전역으로 유지 (PT 포함)
  useEffect(() => {
    // 질문이 있고 면접이 시작 상태일 때 WebSocket 연결 및 면접 시작
    if (questions.length > 0 && step === 'answering') {
      console.log('🔌 면접 시작 - 전역 WebSocket 연결');
      console.log('📞 handleAnalysisResult 콜백 함수:', typeof handleAnalysisResult);
      
      // 총 질문 수 계산: 사용자 설정 InterviewSet 수 * 각 세트당 3개 질문 (주질문 1개 + 꼬리질문 2개)
      const totalQuestionsCount = totalSets * 3; // 각 InterviewSet당 3개 질문
      console.log(`📊 면접 정보:`);
      console.log(`  - 사용자 설정 InterviewSet 수: ${totalSets}`);
      console.log(`  - 예상 총 질문 수: ${totalQuestionsCount} (${totalSets} 세트 × 3개)`);
      console.log(`  - 현재 로드된 질문 수: ${questions.length}`);
      
      startInterview(totalQuestionsCount);
      console.log('🚀 WebSocket 연결 요청 시작...');
      connectWebSocket(handleAnalysisResult);
      console.log('🚀 WebSocket 연결 요청 완료');
    }

    // 컴포넌트 언마운트 시에는 콜백을 제거하지 않음 (CompletionScreen에서도 분석 결과를 받아야 함)
    return () => {
      console.log('🔌 InterviewSession 언마운트 - 콜백 유지 (분석 결과 수신 대기)');
      // removeCallback은 하지 않음 - CompletionScreen에서도 분석 결과를 받아야 함
    };
  }, [questions.length, step, connectWebSocket, startInterview, totalSets, handleAnalysisResult]);

  // 질문이 변경될 때마다 새로운 OpenVidu 세션을 생성
  useEffect(() => {
    if (questions.length === 0 || step !== 'answering') return;

    const currentQuestion = questions[currentQuestionIndex];
    const questionId = currentQuestion?.id?.toString();

    // 재시도 모드면 리트라이 질문의 ID로 세션 참여, 아니면 기존 questionId 사용
    // 리트라이 모드에서는 questions에 이미 올바른 attemptId가 id로 설정되어 있음
    const newSessionId = questionId?.toString();

    if (!newSessionId) {
      console.error(`[Error] 질문 ${currentQuestionIndex + 1}의 세션ID를 계산할 수 없습니다.`);
      return;
    }
    const sessionManager = async () => {
      try {
        if (session) {
          await leaveSession();
        }
        await joinSession(newSessionId);
      } catch (error) {
        console.error(`[Session] 세션 처리 중 오류가 발생했습니다:`, error);
      }
    };
    sessionManager();
  }, [currentQuestionIndex, questions, step]);

  // 세션이 성공적으로 연결되면 녹화를 시작 (중복 방지)
  useEffect(() => {
    console.log('🔍 [녹화시작체크] session:', !!session, 'publisher:', !!publisher, 'questions:', questions.length);
    
    if (session && publisher && questions.length > 0) {
      const sessionId = session.sessionId;
      const currentQuestion = questions[currentQuestionIndex];
      const questionId = currentQuestion?.id;

      console.log('🔍 [녹화시작체크] sessionId:', sessionId, 'questionId:', questionId, 
                  'recordingStarted:', recordingStarted[sessionId], 'currentRecordingId:', currentRecordingId);

      // 이미 이 세션에서 녹화를 시작했거나 현재 녹화 중이면 건너뛰기
      if (questionId && !recordingStarted[sessionId] && !currentRecordingId) {
        console.log('🎥 녹화 시작! sessionId:', sessionId, 'questionId:', questionId);
        setRecordingStarted(prev => ({ ...prev, [sessionId]: true }));
        startRecordingMutation.mutate({
          interviewId: sessionId, // ✅ 이 값이 OpenVidu sessionId와 일치하는지 확인 필요
        });
      } else {
        console.log('🔍 [녹화시작체크] 조건 미충족 - 녹화 시작하지 않음');
      }
    } else {
      console.log('🔍 [녹화시작체크] 필수 조건 미충족');
    }
  }, [session, publisher, questions, currentQuestionIndex, recordingStarted, currentRecordingId]);
  
  // 면접 완료 시 리트라이 상태 정리
  useEffect(() => {
    if (step === 'complete') {
      console.log('🏁 면접 완료 - 리트라이 상태 정리');
      setRetrySetIndex(null);
    }
  }, [step]);

  // 타이머: answering 상태에서만 동작
  useEffect(() => {
    if (step !== 'answering') return;
    const timerId = setInterval(() => {
        if (remainingTime <= 1) {
            handleNextQuestion();
        } else {
            dispatch({ type: 'TICK' });
        }
    }, 1000);
    return () => clearInterval(timerId);
  }, [step, remainingTime]);

  // 세트 피드백 모달 핸들러들
  const handleCloseFeedbackModal = () => {
    setShowSetFeedback(null);
  };

  const handleRetrySet = () => {
      if (showSetFeedback === null) {
        console.error('🔄 리트라이 에러: showSetFeedback이 null입니다');
        return;
      }
      
      const setIndex = showSetFeedback;
      console.log(`🔄 세트 ${setIndex + 1} 리트라이 시작`);
      
      // 세트 인덱스 유효성 검증 (최대 5세트)
      if (setIndex < 0 || setIndex >= 5) {
        console.error(`🔄 리트라이 에러: 잘못된 세트 인덱스 ${setIndex} (유효 범위: 0-4)`);
        alert('잘못된 세트입니다. 다시 시도해주세요.');
        return;
      }
      
      // 현재 질문 수 기반 최대 세트 계산
      const maxSetsBasedOnQuestions = Math.ceil(questions.length / 3);
      if (setIndex >= maxSetsBasedOnQuestions) {
        console.error(`🔄 리트라이 에러: 세트 ${setIndex + 1}이 현재 질문 수(${questions.length})를 초과함`);
        alert('해당 세트의 질문이 아직 생성되지 않았습니다.');
        return;
      }
      
    
    // 해당 세트의 answerAttemptIds 초기화
    setSetAnswerAttempts(prev => ({
      ...prev,
      [setIndex]: []
    }));
    
    // 전체 answerAttemptIds에서 해당 세트 부분 제거
    setAnswerAttemptIds(prev => {
      const newIds = [...prev];
      const startIndex = setIndex * 3;
      // 해당 세트의 answerAttemptIds 제거
      newIds.splice(startIndex, 3);
      return newIds;
    });
    
    // 리트라이할 세트 인덱스 저장
    setRetrySetIndex(setIndex);
    
    // 해당 세트의 첫 번째 질문으로 이동 (세트 시작 인덱스 계산)
    const retryQuestionIndex = setIndex * 3;
    dispatch({ type: 'SET_QUESTION_INDEX', payload: retryQuestionIndex });
    
    // 녹화 상태 초기화
    setRecordingStarted({});
    dispatch({ type: 'SET_RECORDING_ID', payload: null });
    
    // 모달 닫기
    setShowSetFeedback(null);
    
    console.log(`🔄 세트 ${setIndex + 1} 리트라이 설정 완료, 질문 인덱스 0으로 초기화`);
  };

  // 다음 질문 세트 생성 API 호출 함수
  const generateNextQuestionSet = async () => {
    if (!interviewUuid) {
      throw new Error('interviewUuid가 없습니다.');
    }
    
    try {
      console.log(`>>> [API] 다음 질문 세트 생성 요청 - interviewUuid: ${interviewUuid}`);
      
      const response = await apiClient.post(
        '/api/interview/generateQuestions',
        { interviewUuid },
        { 
          withCredentials: true, 
          timeout: 60000, 
          headers: { 'Content-Type': 'application/json' } 
        }
      );
      
      console.log(`>>> [API] 다음 질문 세트 생성 완료:`, response);
      
      // 응답에서 새로운 질문들을 추출하고 ExpandedQ 형태로 변환
      const responseData = response.data || response;
      const newQuestions = responseData?.questions || responseData?.result?.questions || [];
      if (Array.isArray(newQuestions) && newQuestions.length > 0) {
        const expandedNewQuestions = expandQuestions(toFullQs(newQuestions));
        console.log(`>>> [API] 새로운 질문 ${expandedNewQuestions.length}개 추가`);
        dispatch({ type: 'ADD_QUESTIONS', payload: expandedNewQuestions });
      } else {
        console.warn('>>> [API] 새로운 질문이 응답에 없습니다:', responseData);
      }
      
      return response;
    } catch (error) {
      console.error('>>> [API] 질문 생성 실패:', error);
      throw error;
    }
  };



  const handleNextSetFromModal = async () => {
    const nextSetIndex = (showSetFeedback || 0) + 1;
    console.log(`🚀 다음 세트로 진행: 세트 ${nextSetIndex + 1}`);
    
    if (nextSetIndex < totalSets) {
      // 다음 질문 세트 생성 API 호출
      try {
        console.log('>>> [Modal] 다음 질문 세트 생성 요청');
        await generateNextQuestionSet();
        
        // 모달 닫기
        setShowSetFeedback(null);
        
        // 다음 세트의 첫 번째 질문으로 이동
        const nextQuestionIndex = nextSetIndex * 3;
        dispatch({ type: 'SET_QUESTION_INDEX', payload: nextQuestionIndex });
        
        console.log(`>>> [Modal] 세트 ${nextSetIndex + 1} 질문 ${nextQuestionIndex + 1}로 이동 완료`);
        
      } catch (error) {
        console.error('>>> [Modal] 질문 생성 실패:', error);
        alert('다음 질문 세트 생성에 실패했습니다.');
      }
    } else {
      // 마지막 세트인 경우 면접 완료
      dispatch({ type: 'COMPLETE' });
    }
  };

  // ✅ 면접 종료 핸들러 수정
  // const confirmEndInterview = async () => {
  //   console.log('면접을 종료합니다...');
  //   
  //   // 면접 강제 종료 시 WebSocket 연결도 종료
  //   endInterview();
  //   
  //   if (currentRecordingId) {
  //     const stopResult: any = await stopRecordingMutation.mutateAsync(currentRecordingId);
  //     await leaveSession();
  //     // 우선순위: 시작 시 받은 interviewUuid → 정지 응답에서 추출 → state.resultId → 목록
  //     const uuidFromStart = interviewUuid || interviewUuidParam;
  //     const uuidFromStop =
  //       stopResult?.interviewUuid || stopResult?.result?.interviewUuid || stopResult?.data?.interviewUuid;
  //     if (uuidFromStart) {
  //       navigate(`/results/${uuidFromStart}`);
  //       return;
  //     }
  //     if (uuidFromStop) {
  //       navigate(`/results/${uuidFromStop}`);
  //       return;
  //     }
  //   }
  //   await leaveSession();
  //   // resultId가 이미 설정되어 있다면 상세로 이동, 없으면 목록으로 이동
  //   if (state.resultId) {
  //     navigate(`/results/${state.resultId}`);
  //   } else {
  //     navigate('/results');
  //   }
  // };

  const handleNextQuestion = () => {
    if (stopRecordingMutation.isPending) return;

    const processNextQuestion = async () => {
      // 현재 세트 계산
      const currentSet = Math.floor(currentQuestionIndex / 3);
      const isLastQuestionInSet = (currentQuestionIndex + 1) % 3 === 0;
      const isLastQuestionOverall = currentQuestionIndex >= questions.length - 1;

      // 세트 종료 시점
      if (isLastQuestionInSet) {
        console.log(`🎬 세트 ${currentSet + 1} 종료 - 세션 나가기`);
        if (session) {
          try {
            await leaveSession(); // ✅ 세트 종료 시점 sessionLeave
            console.log('🔌 세션 종료 완료');
          } catch (err) {
            console.error('세션 종료 실패:', err);
          }
        }
      }

      // 다음 질문 진행
      if (!isLastQuestionOverall) {
        dispatch({ type: 'NEXT_QUESTION' });
      } else {
        dispatch({ type: 'COMPLETE' });
      }
    };

    if (currentRecordingId) {
      stopRecordingMutation.mutate(currentRecordingId, {
        onSuccess: () => {
          dispatch({ type: 'SET_RECORDING_ID', payload: null });
          processNextQuestion();
        },
        onError: () => {
          dispatch({ type: 'SET_RECORDING_ID', payload: null });
          processNextQuestion();
        }
      });
    } else {
      processNextQuestion();
    }
  };

  if (interviewType === 'presentation') return <PTInterviewLayout sessionId={mySessionId} />;
  if (step === 'complete') {
    console.log('🔍 InterviewSession - CompletionScreen으로 전달하는 데이터:');
    console.log('  - resultId:', resultId);
    console.log('  - interviewType:', interviewType);
    console.log('  - answerAttemptIds:', answerAttemptIds);
    return <CompletionScreen resultId={resultId} interviewType={interviewType} answerAttemptIds={answerAttemptIds} />;
  }

  // 세트 피드백 모달 표시
  const currentSetAttempts = showSetFeedback !== null ? setAnswerAttempts[showSetFeedback] : [];
  const isLastSet = showSetFeedback !== null && showSetFeedback >= totalSets - 1;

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

    if (step === 'preparing') {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/90 backdrop-blur-lg p-10 rounded-2xl shadow-2xl max-w-3xl w-full"
          >
            <h2 className="text-sm font-semibold text-blue-600 mb-2">
              {cur.kind === 'main' ? `질문 ${currentQuestionIndex + 1}` : `꼬리 질문 ${cur.followIndex}`}
            </h2>
            <p className="text-2xl font-bold text-gray-800 mb-8 leading-relaxed">
              {cur.question}
            </p>
            <Button onClick={() => dispatch({ type: 'START_ANSWERING' })} size="lg">
              <Video className="mr-2" />
              답변 시작
            </Button>
          </motion.div>
        </div>
      );
    }

    // answering step
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="relative w-full max-w-5xl aspect-video rounded-lg overflow-hidden shadow-lg bg-black">
          {publisher ? (
            <>
              <UserVideo streamManager={publisher} className="w-full h-full" />
              <div className="absolute top-4 left-4 bg-black/50 text-white p-3 rounded-lg shadow-lg flex items-center gap-2">
                <Timer className="w-6 h-6" />
                <p className="text-2xl font-mono font-bold">
                  {`${Math.floor(remainingTime / 60).toString().padStart(2, '0')}:${(remainingTime % 60).toString().padStart(2, '0')}`}
                </p>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-4 right-4"
              >
                <button
                  onClick={handleNextQuestion}
                  disabled={stopRecordingMutation.isPending}
                  className="bg-blue-600 text-white h-14 px-6 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center disabled:bg-gray-500 shadow-lg"
                >
                  {stopRecordingMutation.isPending ? (
                    <Loader className="animate-spin mr-2" />
                  ) : (
                    <Video className="mr-2" />
                  )}
                  다음으로
                </button>
              </motion.div>
            </>
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <div className="text-center text-gray-200">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                <p>카메라 초기화 중...</p>
              </div>
            </div>
          )}
          {subscribers.map((sub) => (
            <div key={sub.stream.streamId} className="hidden">
              <UserVideo streamManager={sub} />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="w-full h-screen text-white p-8 flex flex-col">
        <header className="w-full max-w-7xl mx-auto">
          <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={questions.length || 1} />
        </header>
        <main className="flex-grow flex items-center justify-center max-w-7xl mx-auto w-full">{renderContent()}</main>
      </div>
      
      {/* 세트 피드백 모달 */}
      <SetFeedbackModal
        isOpen={showSetFeedback !== null}
        onClose={handleCloseFeedbackModal}
        setIndex={showSetFeedback || 0}
        answerAttemptIds={currentSetAttempts}
        onNextSet={handleNextSetFromModal}
        onRetrySet={handleRetrySet}
        isLastSet={isLastSet}
      />
    </>
  );
}
