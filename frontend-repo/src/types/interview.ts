// src/types/interview.ts
export interface FollowUpQuestion {
  id: number;
  question: string;
  userAnswer: string;
  feedback: string;
  improvements: string[];
  intent: string;
  modelAnswer: string;
}

export interface Question {
  id: number;
  question: string;
  userAnswer: string;
  feedback: string;
  improvements: string[];
  intent: string;
  modelAnswer: string;
  followUpQuestions: FollowUpQuestion[];
}

export interface InterviewData {
  company: string;
  position: string;
  type: string;
  date: string;
  time: string;
  duration: string;
  questions: Question[];
}
