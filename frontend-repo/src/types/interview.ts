// src/types/interview.ts

// ai 면접.sql의 QUESTIONS 테이블과 일치하는 타입 (camelCase)
export interface Question {
  questionUuid: string;
  parentUuid?: string | null; // 꼬리 질문이 없을 수 있으므로 optional 또는 null
  questionNumber: number;
  question: string;
  purpose: string;
  suggestedAnswer: string;
  userUuid: string;
  interviewUuid: string;
}

// ai 면접.sql의 INTERVIEWS 테이블과 일치하는 타입 (camelCase)
export interface Interview {
  interviewUuid: string;
  interviewSetsUuid: string;
  interviewType: 'TENACITY' | 'JOB' | 'PT'; // ENUM 타입
  createdAt: string; // 날짜/시간은 string (ISO 8601)으로 받는 것이 일반적
  finishedAt: string;
  questions?: Question[]; // 면접에 포함된 질문 목록 (API 응답에 따라 optional)
}

// 기존의 InterviewData 타입을 유지하되, Question 타입을 새로운 정의로 사용
export interface InterviewData {
  company: string;
  position: string;
  type: string;
  date: string;
  time: string;
  duration: string;
  questions: Question[]; // 새로운 Question 타입으로 교체
}
