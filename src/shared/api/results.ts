// src/api/results.ts
import apiClient from './client';
import { mockResultsData } from '@/pages/ResultsList/mockResultsData'; // 목업 데이터 임포트
import type { InterviewResultResponse, InterviewType } from '@/shared/types/result'; // 타입 임포트

const IS_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 목업 데이터를 가공하여 반환하는 헬퍼 함수
const getProcessedMockData = (): InterviewResultResponse[] => {
  return mockResultsData.map((result, index) => {
    let correctedType: InterviewType;

    // 목 데이터의 영문 타입을 한글 타입으로 변환
    if (result.interviewType === 'behavioral') {
      correctedType = '인성';
    } else if (result.interviewType === 'tech') {
      correctedType = '직무';
    } else {
      // 'PT', '인성', '직무'는 그대로 사용
      correctedType = result.interviewType as InterviewType;
    }

    const hasAverageScore = 'averageScore' in result && typeof result.averageScore === 'number';

    return {
      ...result,
      interviewType: correctedType,
      averageScore: hasAverageScore ? result.averageScore : 80 + (index % 15), // 점수가 없으면 임의 부여
    } as InterviewResultResponse;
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

  const response = await apiClient.get('/api/interview/history');
  return response.data; // 'result' -> 'data'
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

    if (!result) {
      // 404 에러를 모방하여, 실제 API처럼 동작하도록 처리
      return Promise.reject(new Error(`Result with id "${interviewUuid}" not found.`));
    }
    return Promise.resolve(result);
  }
  
  // 실제 API 호출 시에는 interviewType이 필요할 수 있으나, 현재 목업 로직과의 통일성을 위해 uuid만 사용
  const response = await apiClient.get(`/api/interview/history/${interviewUuid}`);
  return response.data; // 'result' -> 'data'
};