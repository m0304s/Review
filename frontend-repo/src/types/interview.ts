// src/types/interview.ts

export interface InterviewQuestion {
  id: number;
  question: string;
  userAnswer: string;
  feedback: string;
  improvements: string[];
  intent: string;
  modelAnswer: string;
  followUpQuestions: InterviewQuestion[]; // 꼬리 질문을 위해 재귀적 구조
}

export interface InterviewData {
  company: string;
  position: string;
  type: string;
  date: string;
  time: string;
  duration: string;
  questions: InterviewQuestion[];
}
