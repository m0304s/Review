// src/api/client.ts
import axios from 'axios';
import { keysToCamel } from '@/utils/dataTransform';

// Zustand 스토어를 직접 import하는 대신, 스토어의 타입만 import합니다.
import type { AuthState } from '@/store/authStore'; 
import { useAuthStore } from '@/store/authStore';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  timeout: 10000,
});

// 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    // 인터셉터 내부에서 getState()를 호출하여 토큰을 가져옵니다.
    // 이 방식은 순환 의존성 문제를 완화하는 데 도움이 될 수 있습니다.
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => {
    const transformedData = keysToCamel(response.data);
    return transformedData;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // 401 에러 시 로그아웃 처리
      useAuthStore.getState().logout();
      // 페이지를 새로고침하여 로그인 페이지로 리디렉션합니다.
      window.location.assign('/auth/login');
    }
    return Promise.reject(error);
  }
);

export default apiClient;