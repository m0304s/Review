// src/api/results.ts
import apiClient from './client';
import { mockResultsData } from '@/data/mockResultsData';
import type { InterviewResultResponse, InterviewType } from '@/types/result';

const IS_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 목업 데이터를 가공하여 반환하는 헬퍼 함수
const getProcessedMockData = (): InterviewResultResponse[] => {
  return mockResultsData.map((result, index) => {
    let correctedType: InterviewType = result.interviewType as InterviewType;
    if (result.interviewType === 'behavioral' || result.interviewType === 'tech') {
      correctedType = '직무'; // 'behavioral'과 'tech'를 '직무'로 통일 (혹은 다른 규칙 적용)
    }

    const hasAverageScore = 'averageScore' in result && typeof result.averageScore === 'number';

    return {
      ...result,
      interviewType: correctedType,
      averageScore: hasAverageScore ? result.averageScore : 80 + (index % 15), // 점수가 없으면 임의 부여
    };
  });
};


// --- API 호출 함수 ---

/**
 * 전체 면접 결과 목록을 가져오는 API
 * @returns {Promise<InterviewResultResponse[]>}
 */
export const getResultsAPI = async (): Promise<InterviewResultResponse[]> => {
  if (IS_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: Returning processed mock results list.');
    return Promise.resolve(getProcessedMockData());
  }

  const response = await apiClient.get('/interview/history');
  return response.result;
};

/**
 * 특정 면접 결과 상세 정보를 가져오는 API
 * @param {string} interviewUuid - 면접 UUID
 * @returns {Promise<InterviewResultResponse | undefined>}
 */
export const getResultDetailAPI = async (
  interviewUuid: string,
): Promise<InterviewResultResponse | undefined> => {
  if (IS_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: Finding mock result for id "${interviewUuid}".`);
    const allMockData = getProcessedMockData();
    const result = allMockData.find(r => r.interviewUuid === interviewUuid);
    return Promise.resolve(result);
  }
  
  // 실제 API 호출 시에는 interviewType이 필요할 수 있으나, 현재 목업 로직과의 통일성을 위해 uuid만 사용
  const response = await apiClient.get(`/interview/history/${interviewUuid}`);
  return response.result;
};
