
import type { ExpandedQ } from '@/pages/InterviewSession/utils/questionUtils';

// 1. 상태(State) 정의
export interface InterviewState {
  step: 'loading' | 'answering' | 'complete';
  questions: ExpandedQ[];
  currentQuestionIndex: number;
  remainingTime: number;
  resultId: string | null;
  currentRecordingId: string | null;
  isConfirmingEnd: boolean; // 종료 확인 모달 상태
  interviewUuid: string | null; // 현재 면접 UUID
  answerAttemptIds: string[]; // 분석 완료된 답변 ID 목록
  setAnswerAttempts: { [setIndex: number]: string[] }; // 세트별 답변 ID
  showSetFeedback: number | null; // 세트 피드백 모달 표시 여부 (세트 인덱스)
  totalSets: number; // 전체 세트 수
}

export const initialState: InterviewState = {
  step: 'loading',
  questions: [],
  currentQuestionIndex: 0,
  remainingTime: 60, // TOTAL_ANSWER_TIME
  resultId: null,
  currentRecordingId: null,
  isConfirmingEnd: false,
  interviewUuid: null,
  answerAttemptIds: [],
  setAnswerAttempts: {},
  showSetFeedback: null,
  totalSets: 3, // 기본값
};

// 2. 액션(Action) 정의
export type InterviewAction =
  | { type: 'START_INTERVIEW'; payload: { questions: ExpandedQ[]; interviewUuid: string; totalSets: number } }
  | { type: 'LOAD_RETRY_QUESTIONS'; payload: ExpandedQ[] }
  | { type: 'NEXT_QUESTION' }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'TICK' }
  | { type: 'ADD_QUESTIONS'; payload: ExpandedQ[] }
  | { type: 'SET_RECORDING_ID'; payload: string | null }
  | { type: 'SET_RESULT_ID'; payload: string | null }
  | { type: 'SET_QUESTION_INDEX'; payload: number }
  | { type: 'SHOW_END_CONFIRM' }
  | { type: 'HIDE_END_CONFIRM' }
  | { type: 'ADD_ANSWER_ATTEMPT_ID'; payload: string }
  | { type: 'SHOW_SET_FEEDBACK'; payload: number }
  | { type: 'HIDE_SET_FEEDBACK' }
  | { type: 'RESET_SET_ATTEMPTS'; payload: number } // 세트 재시도
  | { type: 'SET_TOTAL_SETS'; payload: number };


// 3. 리듀서(Reducer) 함수
const TOTAL_ANSWER_TIME = 60;

export function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'START_INTERVIEW':
      return {
        ...state,
        step: 'answering',
        questions: action.payload.questions,
        interviewUuid: action.payload.interviewUuid,
        totalSets: action.payload.totalSets,
        currentQuestionIndex: 0,
        remainingTime: TOTAL_ANSWER_TIME,
        currentRecordingId: null,
      };

    case 'LOAD_RETRY_QUESTIONS':
      return {
        ...state,
        step: 'answering',
        questions: action.payload,
        currentQuestionIndex: 0,
        remainingTime: TOTAL_ANSWER_TIME,
      };

    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return {
          ...state,
          currentQuestionIndex: state.currentQuestionIndex + 1,
          remainingTime: TOTAL_ANSWER_TIME,
          currentRecordingId: null,
        };
      }
      return { ...state, step: 'complete', currentRecordingId: null };

    case 'COMPLETE_INTERVIEW':
      return { ...state, step: 'complete', currentRecordingId: null };

    case 'TICK':
      return {
        ...state,
        remainingTime: state.remainingTime > 0 ? state.remainingTime - 1 : 0,
      };

    case 'ADD_QUESTIONS':
      return { ...state, questions: [...state.questions, ...action.payload] };

    case 'SET_RECORDING_ID':
      return { ...state, currentRecordingId: action.payload };

    case 'SET_RESULT_ID':
      return { ...state, resultId: action.payload };

    case 'SET_QUESTION_INDEX':
      return {
        ...state,
        currentQuestionIndex: action.payload,
        remainingTime: TOTAL_ANSWER_TIME,
        currentRecordingId: null,
      };

    case 'SHOW_END_CONFIRM':
      return { ...state, isConfirmingEnd: true };

    case 'HIDE_END_CONFIRM':
      return { ...state, isConfirmingEnd: false };

    case 'ADD_ANSWER_ATTEMPT_ID': {
      const newId = action.payload;
      if (state.answerAttemptIds.includes(newId)) return state;

      const newAnswerAttemptIds = [...state.answerAttemptIds, newId];
      const totalCollected = newAnswerAttemptIds.length -1;
      const targetSet = Math.floor(totalCollected / 3);

      const currentSetAttempts = state.setAnswerAttempts[targetSet] || [];
      if (currentSetAttempts.includes(newId)) return state;

      const newSetAttempts = {
        ...state.setAnswerAttempts,
        [targetSet]: [...currentSetAttempts, newId],
      };

      return {
        ...state,
        answerAttemptIds: newAnswerAttemptIds,
        setAnswerAttempts: newSetAttempts,
      };
    }

    case 'SHOW_SET_FEEDBACK':
      return { ...state, showSetFeedback: action.payload };

    case 'HIDE_SET_FEEDBACK':
      return { ...state, showSetFeedback: null };

    case 'RESET_SET_ATTEMPTS': {
        const setIndex = action.payload;
        const newSetAttempts = { ...state.setAnswerAttempts, [setIndex]: [] };
        
        // 전체 ID 목록에서도 해당 세트 ID들을 제거하는 로직이 필요하지만,
        // 복잡성을 줄이기 위해 우선 세트별 목록만 초기화합니다.
        // (실제 로직은 useInterviewFlow에서 더 정교하게 처리될 수 있습니다.)
        return { ...state, setAnswerAttempts: newSetAttempts };
    }
      
    case 'SET_TOTAL_SETS':
        return { ...state, totalSets: action.payload };

    default:
      return state;
  }
}
