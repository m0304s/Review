// src/api/profile.ts
import apiClient from '@/shared/api/client';
import type { MyPageData } from '@/shared/types/user';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 마이페이지 데이터를 가져오는 API
export const getMyPageDataAPI = async (): Promise<MyPageData> => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: getMyPageDataAPI');
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          profile: {
            id: 'mockUser',
            email: 'mock@example.com',
            username: 'Mock User',
            loginType: 'LOCAL',
          },
          summary: {
            completedInterviewCount: 5,
            totalPracticeSeconds: 7200,
          },
          file: [
            {
              fileUuid: 'mock-uuid-1',
              fileType: 'resume',
              company: 'Mock Company',
              job: 'Frontend Developer',
              fileUrl: 'https://example.com/mock-resume.pdf',
              uploadedAt: new Date().toISOString(),
            },
            {
              fileUuid: 'mock-uuid-2',
              fileType: 'portfolio',
              company: 'Mock Company',
              job: 'Frontend Developer',
              fileUrl: 'https://example.com/mock-portfolio.pdf',
              uploadedAt: new Date().toISOString(),
            },
          ],
        });
      }, 400);
    });
  }
  
  // 실제 API 호출
  const response = await apiClient.get<{ result: MyPageData }>('/api/user/mypage');
  return response.data.result;
};
