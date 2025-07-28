// src/api/results.ts
import { mockResultsData } from '@/data/mockResultsData';
import apiClient from './client';
import type { Result } from '@/types/result';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 전체 면접 결과 목록을 가져오는 API
export const getResultsAPI = async (): Promise<Result[]> => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: getResultsAPI');
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockResultsData);
      }, 600);
    });
  }
  const data = await apiClient.get<Result[]>('/results');
  return data;
};

// 특정 면접 결과 상세 정보를 가져오는 API
export const getResultDetailAPI = async (id: string): Promise<Result | undefined> => {
  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: getResultDetailAPI for id "${id}"`);
    return new Promise(resolve => {
      setTimeout(() => {
        // 먼저 기존 목업 데이터에서 ID를 찾아봅니다.
        let result = mockResultsData.find(r => r.id === id);
        
        // 만약 찾지 못했고, ID가 'result-'로 시작하는 동적 ID라면,
        // 목업 데이터의 첫 번째 항목을 기반으로 가짜 상세 데이터를 생성합니다.
        if (!result && id.startsWith('result-')) {
          console.log(` fabricating mock data for dynamic ID: ${id}`);
          const baseResult = mockResultsData[0]; // 첫 번째 결과를 템플릿으로 사용
          result = {
            ...baseResult,
            id: id,
            interviewDate: new Date().toISOString(),
            title: "최근에 완료된 AI 면접",
          };
        }
        
        resolve(result);
      }, 300);
    });
  }

  // 실제 API 호출
  const data = await apiClient.get<Result>(`/results/${id}`);
  return data;
};