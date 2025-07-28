// src/api/interview.ts
import { interviewDataMap } from '../data/interviewData';
import apiClient from './client';
import type { InterviewData } from '@/types/interview';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 면접 질문 목록을 가져오는 API
export const getInterviewQuestionsAPI = async (
  type: string,
): Promise<InterviewData> => {
  if (API_MOCKING_ENABLED) {
    console.log(
      `✅ Mocking enabled: getInterviewQuestionsAPI for type "${type}"`,
    );
    return new Promise((resolve) => {
      setTimeout(() => {
        // type에 맞는 목업 데이터를 반환합니다. 'tech', 'behavioral' 등이 아니면 기본값을 사용합니다.
        const data = interviewDataMap[type] || interviewDataMap.general;
        resolve(data);
      }, 300);
    });
  }

  // 실제 API 호출
  const data = await apiClient.get<InterviewData>('/interview/questions', {
    params: { type }, // 쿼리 파라미터로 면접 종류 전달
  });
  return data;
};
