// src/api/client.ts
import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const apiClient = axios.create({
  // .env 파일에 정의된 값이 없다면 로컬호스트를 기본값으로 사용합니다.
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  timeout: 10000,
});

// 요청 인터셉터: 모든 요청이 보내지기 전에 실행됩니다.
apiClient.interceptors.request.use(
  (config) => {
    // Zustand 스토어에서 토큰을 가져옵니다.
    // authStore에 'token' 상태가 추가되어야 정상 동작합니다.
    const { token } = useAuthStore.getState();
    if (token) {
      // 헤더에 'Bearer 토큰' 형식으로 인증 정보를 추가합니다.
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 응답 인터셉터 (옵션): 응답을 받은 후 공통 처리를 할 수 있습니다.
apiClient.interceptors.response.use(
  (response) => {
    // 성공적인 응답 데이터만 반환합니다.
    return response.data;
  },
  (error) => {
    // 401 Unauthorized 에러 발생 시 자동 로그아웃 처리
    if (error.response && error.response.status === 401) {
      useAuthStore.getState().logout();
      // 로그인 페이지로 리디렉션
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  },
);

export default apiClient;
