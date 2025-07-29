// src/api/results.ts
import apiClient from './client';
import { mockResultsData } from '@/data/mockResultsData';
import type { InterviewResult, PTInterviewResult, InterviewResultSummary, InterviewResultResponse } from '@/types/result';

// .env 파일의 VITE_API_MOCKING 변수가 'true'인지 확인합니다.
const IS_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 목업 데이터를 미리 한 번만 변환하여 캐싱합니다.
const mockSummaryList: InterviewResultSummary[] = mockResultsData.map(r => ({
  interviewUuid: r.interviewUuid,
  interviewType: r.interviewType,
  enterpriseName: r.enterpriseName,
  position: r.position,
  createdAt: r.createdAt,
}));


// --- API 호출 함수 ---

/**
 * 전체 면접 결과 목록을 가져오는 API (요약 정보)
 * @returns {Promise<InterviewResultSummary[]>}
 */
export const getResultsAPI = async (): Promise<InterviewResultSummary[]> => {
  if (IS_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: Returning cached mock results list.');
    // 항상 동일한 참조의 배열을 반환하도록 수정합니다.
    return Promise.resolve(mockSummaryList);
  }

  // TODO: 백엔드 면접 목록 조회 API 엔드포인트 확정 필요
  const response = await apiClient.get('/interview/history');
  // API 응답의 실제 구조에 따라 'response.data.result' 또는 다른 경로를 사용해야 할 수 있습니다.
  return response.data.result;
};

/**
 * 특정 면접 결과 상세 정보를 가져오는 API
 * @param {string} interviewUuid - 면접 UUID
 * @param {'PT' | '직무' | '인성'} interviewType - 면접 유형
 * @returns {Promise<InterviewResultResponse | undefined>}
 */
export const getResultDetailAPI = async (
  interviewUuid: string,
  interviewType: 'PT' | '직무' | '인성',
): Promise<InterviewResultResponse | undefined> => {
  if (IS_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: Finding mock result for id "${interviewUuid}" and type "${interviewType}".`);
    if (interviewType === 'PT') {
      const ptResult = mockResultsData.find(r => r.interviewUuid === interviewUuid && r.interviewType === 'PT');
      return Promise.resolve(ptResult as PTInterviewResult);
    }
    // find는 새로운 객체를 반환하지 않으므로 이 부분은 괜찮습니다.
    const result = mockResultsData.find(r => r.interviewUuid === interviewUuid);
    return Promise.resolve(result as InterviewResult);
  }

  // 면접 유형에 따라 다른 엔드포인트로 요청
  const endpoint =
    interviewType === 'PT'
      ? `/interview/history/pt/${interviewUuid}`
      : `/interview/history/competency/${interviewUuid}`;

  try {
    const response = await apiClient.get(endpoint, {
      params: { interviewType }, // 쿼리 파라미터로 interviewType 전달
    });

    if (response.data && response.data.result) {
      // API 응답 데이터가 새로운 타입과 호환되므로 변환 없이 바로 반환
      return response.data.result;
    }
    return undefined;
  } catch (error) {
    console.error('Error fetching result detail:', error);
    // 에러 발생 시 undefined 반환 또는 에러 객체 throw
    return undefined;
  }
};
