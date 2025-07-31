// src/api/client.ts
import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

import type { AxiosError } from 'axios';

interface RefreshErrorResponse  {
  message: string;
}

const apiClient = axios.create({
  // .env 파일에 정의된 값이 없다면 로컬호스트를 기본값으로 사용
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  timeout: 10000,
});

// 토큰 갱신 중복 요청 방지
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (error: any) => void;
}> = [];

// 요청 인터셉터: 모든 요청이 보내지기 전에 실행
apiClient.interceptors.request.use(
  (config) => {
    // Zustand 스토어에서 토큰 가져오기
    // authStore에 'token' 상태가 추가되어야 정상 동작
    const { token } = useAuthStore.getState();
    if (token) {
      // 헤더에 'Bearer 토큰' 형식으로 인증 정보를 추가
      // 로그인 상태에서 API 요청 보낼 수 있게 처리
      // 서버는 API에서 이 토큰을 확인해서 사용자 인증 확인
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 대기 중인 요청들을 처리하는 함수
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  
  failedQueue = [];
};

// 응답 인터셉터 - 토큰 갱신 로직 포함
apiClient.interceptors.response.use(
  (response) => {
    // 성공적인 응답 데이터만 반환
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // 401 에러이고 토큰 갱신을 시도하지 않은 요청인 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      const { refreshToken } = useAuthStore.getState();
      
      // refreshToken이 없으면 로그아웃
      if (!refreshToken) {
        useAuthStore.getState().logout();
        window.location.href = '/auth/login';
        return Promise.reject(error);
      }

      // 이미 토큰 갱신 중이면 대기열에 추가
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // 토큰 갱신 요청 (refreshTokenAPI를 직접 import하면 순환 참조 발생)
        const response = await axios.post(
          `${apiClient.defaults.baseURL}/api/auth/refresh`,
          { refreshToken }
        );

        const { result } = response.data;
        const newAccessToken = result.accessToken;

        // AccessToken만 업데이트 (간소화된 처리)
        const authStore = useAuthStore.getState();
        authStore.refreshAccessToken(newAccessToken);

        // 대기 중인 요청들 처리
        processQueue(null, newAccessToken);

        // 원래 요청 재시도
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);

      } catch (refreshError) {
        const err = refreshError as AxiosError<RefreshErrorResponse>;

        // 토큰 갱신 실패 시 세부적인 에러 처리
        const errorMessage = err.response?.data?.message;
        
        console.error('토큰 갱신 실패:', errorMessage || err.message);
        
        // 로그아웃된 사용자이거나 유효하지 않은 refreshToken인 경우
        if (errorMessage === '로그아웃된 사용자입니다.' || 
            errorMessage === '유효하지 않은 refreshToken 토큰입니다.') {
          console.log('RefreshToken 무효화 - 로그아웃 처리');
        }
        
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        window.location.href = '/auth/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
