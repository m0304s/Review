// src/types/interview.ts

/** ---------- 프론트엔드에서 사용하는 데이터 구조 ---------- */

// 면접 설정 페이지에서 다음 페이지로 전달되는 설정 값 모음
export interface InterviewSettings {
  interviewType: string;
  recruitUuid: string;
  companyName: string;
  jobName: string;
  questionCount: number;
  resumeUuid?: string | null;
  portfolioUuid?: string | null;
  scriptFileUuid?: string | null;
}


/** ---------- 실제 DB/백엔드 연동 타입 ---------- */
export interface Question {
  questionUuid: string;
  parentUuid?: string | null;
  questionNumber: number;
  question: string;
  purpose: string;
  suggestedAnswer: string;
  userUuid: string;
  interviewUuid: string;
}

export interface Interview {
  interviewUuid: string;
  interviewSetsUuid: string;
  interviewType: 'TENACITY' | 'JOB' | 'PT';
  createdAt: string;
  finishedAt: string;
  questions?: Question[];
}

/** ---------- 프론트엔드 mock/시뮬레이션용 타입 ---------- */
export interface InterviewQuestion {
  id: number;
  question: string;
  userAnswer: string;
  feedback: string;
  improvements: string[];
  intent: string;
  modelAnswer: string;
  followUpQuestions: string[];
}

export interface InterviewData {
  company: string;
  position: string;
  type: string;
  date: string;
  time: string;
  duration: string;
  questions: InterviewQuestion[]; // 프론트엔드 mock용 타입
}


/** ---------- API 응답 타입 ---------- */
export interface StartInterviewResponse {
  interviewUuid: string;
  questionUuid: string;
  title: string;
  situation: string;
}

export interface GenerateQuestionsResponse {
  // 명세서에는 {} 이지만, 실제로는 다음 질문이 올 것으로 예상하고 타입을 정의합니다.
  nextQuestion: Question;
}

export interface RetryPtResponse {
  interviewSetUuid: string;
  ptInterview: {
    id: string;
    title: string;
    situation: string;
    attemptNumber: number;
  }[];
  questions: {
    id: string;
    question: string;
    intent: string;
    rationale: string;
    attemptNumber: number;
  }[];
  processingTimeMs: number;
}

export interface RetryCompetencyResponse {
  interviewSetUuid: string;
  questions: {
    id: string;
    question: string;
    intent: string;
    rationale: string;
    attemptNumber: number;
    followUps: {
      id: string;
      question: string;
      intent: string;
      rationale: string;
      attemptNumber: number;
    }[];
  }[];
  processingTimeMs: number;
}

export interface CreateAnswerAttemptResponse {
  sessionId: string;
}

export interface StartRecordingResponse {
  id: string;
  sessionId: string;
  status: string;
  duration: number;
  url: string;
}

export interface StopRecordingResponse extends StartRecordingResponse {}

// 답변 제출을 위한 타입 (가정)
export interface SubmitAnswerRequest {
  interviewUuid: string;
  questionUuid: string;
  recordingId: string;
  // 기타 필요한 데이터
}
