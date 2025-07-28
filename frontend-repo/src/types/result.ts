// src/types/result.ts

// 꼬리 질문 타입을 먼저 정의합니다.
export interface FollowUpQuestion {
  questionId: string;
  questionText: string;
  answerVideoUrl?: string;
  feedback?: string;
  score?: number;
  userAnswer?: string;
  improvements?: string[];
  intent?: string;
  modelAnswer?: string;
}

// 기본 질문 분석 데이터 타입
export interface QuestionAnalysis {
  questionId: string;
  questionText: string;
  answerVideoUrl: string;
  feedback: string;
  score: number;
  emotionAnalysis: {
    labels: string[];
    data: number[];
  };
  userAnswer?: string;
  improvements?: string[];
  intent?: string;
  modelAnswer?: string;
  followUpQuestions?: FollowUpQuestion[];
  // PT 면접을 위한 필드 추가
  whiteboardSnapshotUrl?: string;
}

// Chart.js와 호환되는 감정 데이터셋 타입
export interface EmotionDataset {
  label: string;
  data: number[];
  borderColor: string;
  backgroundColor: string;
}

// 전체 면접 결과 데이터 타입
export interface Result {
  id: string;
  userId: string;
  interviewType: string;
  interviewDate: string;
  overallScore: number;
  summary: string;
  questions: QuestionAnalysis[];
  emotionData: {
    labels: string[];
    datasets: EmotionDataset[];
  };
  // 상세 페이지 표시를 위한 추가 정보
  company?: string;
  position?: string;
  duration?: string;
  time?: string;
}
