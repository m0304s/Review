// src/api/interview.ts
import { interviewDataMap } from '@/data/interviewData';
import apiClient from './client';
import type { InterviewData } from '@/types/interview';

// 사용할 인터뷰 타입 정의 (job: 직무, personality: 인성, pt: PT)
type InterviewType = 'job' | 'personality' | 'pt';

// (한글이 들어올 경우 변환해주는 맵, UI에서 영문 키만 쓰면 불필요)
const typeMap: Record<string, InterviewType> = {
  '직무': 'job',
  '인성': 'personality',
  'pt': 'pt',
  'PT': 'pt',
};

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 면접 질문 목록을 가져오는 API
export const getInterviewQuestionsAPI = async (
  type: InterviewType | string
): Promise<InterviewData> => {
  // 한글 또는 잘못된 키 방지용 변환 처리
  const safeType: InterviewType =
    (typeMap[type] as InterviewType) ||
    (['job', 'personality', 'pt'].includes(type) ? (type as InterviewType) : 'job');

  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: getInterviewQuestionsAPI for type "${safeType}"`);
    // 타입이 없을 경우 기본값('job') 사용
    const data = interviewDataMap[safeType] || interviewDataMap['job'];
    return new Promise(resolve => {
      setTimeout(() => resolve(data), 300);
    });
  }

  // 실제 API 호출
  const response = await apiClient.get<InterviewData>('/interview/questions', {
    params: { type: safeType } // 영문 키만 백엔드에 전달
  });
  return response.data;
};
