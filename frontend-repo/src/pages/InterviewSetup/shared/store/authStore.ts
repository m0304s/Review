// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LoginResponse } from '../types/user';

interface AuthState {
  user: {
    name: string;
    email: string;
  } | null;
  isLoggedIn: boolean;
  userId: string | null;
  username: string | null;
  accessToken: string | null;
  loginType: string | null;
  token: string | null;
  login: (loginResponse: LoginResponse) => void;
  logout: () => void;
  refreshAccessToken: (newAccessToken: string) => void;
  reset: () => void;
}

const initialState: Omit<AuthState, 'login' | 'logout' | 'refreshAccessToken' | 'reset'> = {
  user: null,
  isLoggedIn: false,
  userId: null,
  username: null,
  accessToken: null,
  loginType: null,
  token: null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      login: (loginResponse: LoginResponse) => {
        const { result } = loginResponse;
        set({
          userId: result.id,
          username: result.username,
          isLoggedIn: true,
          accessToken: result.accessToken,
          token: result.accessToken,
          loginType: result.loginType,
          user: {
            name: result.username,
            email: result.id,
          },
        });
      },
      logout: () => {
        set({
          userId: null,
          username: null,
          isLoggedIn: false,
          accessToken: null,
          loginType: null,
          token: null,
          user: null,
        });
      },
      refreshAccessToken: (newAccessToken) => {
        set((state) => ({
          ...state,
          accessToken: newAccessToken,
          token: newAccessToken,
        }));
      },
      reset: () => {
        set(initialState as AuthState);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        userId: state.userId,
        username: state.username,
        loginType: state.loginType,
      }),
    },
  ),
);

export const resetAuthStore = () => {
  useAuthStore.setState(initialState as AuthState);
};