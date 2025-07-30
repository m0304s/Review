// src/data/interviewData.ts
import type { InterviewData } from '@/types/interview';

const commonQuestions = {
  tech: [
    {
      id: 1,
      question: 'React의 상태 관리 라이브러리에 대해 설명해주세요.',
      userAnswer: 'Redux, MobX, Recoil 등이 있습니다...',
      feedback: '주요 상태 관리 라이브러리에 대한 이해도가 높습니다...',
      improvements: [
        '각 라이브러리의 구체적인 사용 사례를 들어 설명하기',
        '라이브러리 선택 기준 언급',
        'Context API와의 비교'
      ],
      intent: 'React 생태계 상태 관리 도구 이해 평가',
      modelAnswer: 'Redux는 단일 스토어, MobX는 반응형...',
      followUpQuestions: [],
    },
    // ... 추가 질문
  ],
  behavioral: [
    {
      id: 3,
      question: '가장 어려웠던 프로젝트 경험과 해결 과정',
      userAnswer: '레거시 시스템을 리액트로 마이그레이션...',
      feedback: '동료와 협업을 강조한 점 긍정적...',
      improvements: [
        '기술적 결정 구체적으로 언급',
        '개인적 성장 어필'
      ],
      intent: '문제 해결 능력과 협업 능력 평가',
      modelAnswer: 'jQuery 코드 이커머스 플랫폼을 React로...',
      followUpQuestions: [],
    },
  ]
};

export const mockTechInterview: InterviewData = {
  company: 'TechCorp',
  position: '프론트엔드 개발자',
  type: '기술 면접',
  date: '2024-07-26',
  time: '14:00',
  duration: '30분',
  questions: commonQuestions.tech,
};

export const mockBehavioralInterview: InterviewData = {
  company: 'Innovate Inc.',
  position: '신입 개발자',
  type: '인성 면접',
  date: '2024-07-25',
  time: '11:00',
  duration: '20분',
  questions: commonQuestions.behavioral,
};

export const interviewDataMap = {
  tech: mockTechInterview,
  behavioral: mockBehavioralInterview,
  general: mockTechInterview,
};
