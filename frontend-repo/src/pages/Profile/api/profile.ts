// src/api/profile.ts
import { mockDocumentsData } from '@/pages/Profile/mockDocumentsData';
import apiClient from '@/shared/api/client';
import type { Document } from '@/shared/types/document';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 내 문서 목록을 가져오는 API
export const getMyDocumentsAPI = async (): Promise<Document[]> => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: getMyDocumentsAPI');
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockDocumentsData);
      }, 400);
    });
  }
  
  // 실제 API 호출
  const response = await apiClient.get<Document[]>('/profile/documents');
  return response.data;
};
