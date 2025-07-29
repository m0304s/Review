// src/types/result.ts

// 답변 시도에 대한 타입
export interface AnswerAttempt {
  attemptNumber: number;
  videoUrl: string;
  elapsedTime: number;
}

// 꼬리 질문을 포함하는 재귀적인 질문 타입
export interface Question {
  question: string;
  questionNumber: number;
  purpose: string;
  suggestedAnswer: string;
  feedback: string;
  improvementSuggestions: string; // API 오타 수정 (suggestions)
  emotionTimeline: any[]; // 실제 데이터 구조에 맞게 수정 필요
  answerAttempts: AnswerAttempt[];
  children: Question[]; // 꼬리 질문
}

// 기본 면접 결과 타입 (직무, 인성)
export interface InterviewResult {
  interviewUuid: string;
  interviewType: '직무' | '인성' | 'PT';
  createdAt: string;
  finishedAt: string;
  enterpriseName: string;
  position: string;
  questions: Question[];
}

// PT 면접 결과 타입 (기본 면접 결과 확장)
export interface PTInterviewResult extends InterviewResult {
  interviewType: 'PT';
  title: string;
  situation: string;
  whiteboardContent: string;
}

// API 응답을 위한 유니온 타입
export type InterviewResultResponse = InterviewResult | PTInterviewResult;

// 목록 조회를 위한 요약 정보 타입 (필요시 추가)
export interface InterviewResultSummary {
  interviewUuid: string;
  interviewType: string;
  enterpriseName: string;
  position: string;
  createdAt: string;
  // 필요하다면 다른 요약 정보 추가
}