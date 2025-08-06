// src/api/results.ts
import apiClient from '@/shared/api/client';
import type { InterviewHistoryResponse, InterviewItem, InterviewResultSummary, InterviewType } from '@/shared/types/result';

// API 타입을 프론트엔드 타입으로 변환하는 헬퍼 함수
const convertApiTypeToFrontendType = (apiType: 'TENACITY' | 'JOB' | 'PT'): InterviewType => {
  switch (apiType) {
    case 'TENACITY':
      return '인성';
    case 'JOB':
      return '직무';
    case 'PT':
      return 'PT';
    default:
      return '직무'; // 기본값
  }
};

// InterviewItem을 InterviewResultSummary로 변환하는 함수
const convertToResultSummary = (item: InterviewItem): InterviewResultSummary => ({
  interviewUuid: item.interviewUuid,
  interviewType: convertApiTypeToFrontendType(item.interviewType),
  enterpriseName: item.enterpriseName,
  position: item.position,
  createdAt: item.createdAt,
  averageScore: 85, // API에서 제공하지 않으므로 기본값 설정 (추후 API 업데이트 필요)
});

// --- API 호출 함수 ---

/**
 * 전체 면접 결과 목록을 가져오는 API
 * @returns {Promise<InterviewResultSummary[]>}
 */
export const getResultsAPI = async (): Promise<InterviewResultSummary[]> => {
  console.log('🚀 Calling API: api/interview/history');
  
  const response: InterviewHistoryResponse = await apiClient.get('/api/interview/history');
  console.log('📥 API Response:', response);
  
  // API 응답 구조 검증
  if (response && response.result && Array.isArray(response.result.interviews)) {
    console.log('✅ Successfully parsed API response');
    // InterviewItem[]을 InterviewResultSummary[]로 변환
    return response.result.interviews.map(convertToResultSummary);
  } else {
    console.error('❌ Unexpected API response structure:', response);
    return [];
  }
};

/**
 * 특정 면접 결과 상세 정보를 가져오는 API
 * @param {string} interviewUuid - 면접 UUID
 * @returns {Promise<InterviewResultResponse | undefined>}
 */
export const getResultDetailAPI = async (
  interviewUuid: string,
): Promise<InterviewHistoryResponse | undefined> => {
  console.log(`🚀 Calling API: /interview/history/${interviewUuid}`);
  
  const response = await apiClient.get(`/interview/history/${interviewUuid}`);
  console.log('📥 API Detail Response:', response);
  
  // 응답 구조 확인 및 타입 안전성 보장
  if (response && typeof response === 'object' && 'result' in response) {
    return response.result as InterviewHistoryResponse;
  } else if (response && typeof response === 'object' && 'data' in response) {
    return response.data as InterviewHistoryResponse;
  } else if (response && typeof response === 'object') {
    return response as InterviewHistoryResponse;
  }
  
  return undefined;
};

/**
 * 면접 기록을 삭제하는 API
 */
export const deleteInterviewAPI = async (interviewUuid: string) => {
  console.log(`🚀 Calling API: DELETE /interview/history/${interviewUuid}`);
  
  const response = await apiClient.delete(`/interview/history/${interviewUuid}`);
  console.log('📥 Delete API Response:', response);
  
  return response;
};