// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  name: string;
  email: string;
}

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  token: string | null; // API 인증에 사용할 토큰
  login: (userData: User, token: string) => void; // 로그인 시 유저 정보와 토큰을 함께 저장
  logout: () => void;
  reset: () => void; // 테스트를 위한 리셋 액션
}

const initialState = {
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
        set(initialState);
      },
    }),
    {
      name: 'auth-storage', // localStorage에 저장될 때 사용될 키 이름
    },
  ),
);
