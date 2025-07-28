// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/user';

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  token: string | null; // API 인증에 사용할 토큰
  login: (userData: User, token: string) => void; // 로그인 시 유저 정보와 토큰을 함께 저장
  logout: () => void;
  reset: () => void; // 테스트를 위한 리셋 액션
}

const initialState: Omit<AuthState, 'login' | 'logout' | 'reset'> = {
  isLoggedIn: false,
  user: null,
  token: null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      login: (userData, token) => {
        set({ user: userData, isLoggedIn: true, token: token });
      },
      logout: () => {
        set({ user: null, isLoggedIn: false, token: null });
      },
      reset: () => {
        set(initialState as AuthState);
      },
    }),
    {
      name: 'auth-storage', // localStorage에 저장될 때 사용될 키 이름
    },
  ),
);

// --- Zustand 스토어의 상태를 초기화하는 유틸리티 함수 ---
// 주로 테스트 환경에서 각 테스트가 독립적으로 실행되도록 보장하기 위해 사용됩니다.
// `beforeEach`나 `afterEach`에서 이 함수를 호출하여 테스트 간의 상태 공유를 방지합니다.
export const resetAuthStore = () => {
  useAuthStore.setState(initialState as AuthState);
};
