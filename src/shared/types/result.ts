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
  improvementSuggestions: string;
  emotionTimeline: unknown[];
  answerAttempts: AnswerAttempt[];
  children: Question[];
}

// interviewType을 위한 타입 정의
export type InterviewType = '직무' | '인성' | 'PT';

// 기본 면접 결과 타입 (직무, 인성)
export interface InterviewResult {
  interviewUuid: string;
  // 목업 데이터의 영문 타입을 임시로 허용
  interviewType: InterviewType | 'tech' | 'behavioral';
  createdAt: string;
  finishedAt: string;
  enterpriseName: string;
  position: string;
  averageScore: number; // 평균 점수 추가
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

// 목록 조회를 위한 요약 정보 타입 (이제 전체 데이터를 사용하므로 주석 처리 또는 삭제 가능)
export interface InterviewResultSummary {
  interviewUuid: string;
  interviewType: InterviewType;
  enterpriseName: string;
  position: string;
  createdAt: string;
  averageScore: number;
  title?: string; // PT 면접에만 존재하므로 선택적 속성
}


// 필터링을 위한 타입
export type FilterType = 'all' | 'tech' | 'behavioral' | 'pt';