// src/api/results.ts
import { mockResultsData } from '@/data/mockResultsData';
import apiClient from './client';
import type { Result } from '@/types/result';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 전체 면접 결과 목록을 가져오는 API
export const getResultsAPI = async (): Promise<Result[]> => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: getResultsAPI');
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockResultsData);
      }, 600); // 0.6초 딜레이
    });
  }

  // 실제 API 호출
  const data = await apiClient.get<Result[]>('/results');
  return data;
};

// 특정 면접 결과 상세 정보를 가져오는 API
export const getResultDetailAPI = async (
  id: string,
): Promise<Result | undefined> => {
  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: getResultDetailAPI for id "${id}"`);
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = mockResultsData.find((r) => r.id === id);
        resolve(result);
      }, 300);
    });
  }

  // 실제 API 호출
  const data = await apiClient.get<Result>(`/results/${id}`);
  return data;
};
