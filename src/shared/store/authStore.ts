// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/shared/types/user';

// 로그인 API 응답 타입
interface LoginResponse {
  status: number;
  message: string;
  result: {
    id: string;
    username: string;
    accessToken: string;
    loginType: string;
  };
}

// 회원가입 폼에서 관리할 데이터 타입
interface RegisterFormData {
  id: string;
  email: string;
  password: string;
  name: string;
}

// 비밀번호 찾기 상태
interface ForgotPasswordState {
  step: number;
  email: string;
}

// 회원가입 상태
interface RegisterState {
  step: number;
  formData: RegisterFormData;
}

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  accessToken: string | null;
  tokenType: string | null;
  loginType: string | null;
  token: string | null; // 기존 호환성을 위해 유지 (accessToken과 동일)
  
  // 회원가입 상태
  register: RegisterState;
  
  // 비밀번호 찾기 상태
  forgotPassword: ForgotPasswordState;
  
  // 로그인 액션
  login: (loginResponse: LoginResponse) => void;
  logout: () => void;
  
  // 토큰 갱신 액션 (AccessToken만 업데이트)
  refreshAccessToken: (newAccessToken: string) => void;
  
  // 회원가입 액션
  setRegisterStep: (step: number) => void;
  updateRegisterFormData: (data: Partial<RegisterFormData>) => void;
  resetRegister: () => void;
  
  // 비밀번호 찾기 액션
  setForgotPasswordStep: (step: number) => void;
  setForgotPasswordEmail: (email: string) => void;
  resetForgotPassword: () => void;
  
  reset: () => void; // 테스트를 위한 리셋 액션
}

const initialRegisterState: RegisterState = {
  step: 1,
  formData: {
    id: '',
    email: '',
    password: '',
    name: '',
  },
};

const initialForgotPasswordState: ForgotPasswordState = {
  step: 1,
  email: '',
};

const initialState: Omit<AuthState, 'login' | 'logout' | 'refreshAccessToken' | 'setRegisterStep' | 'updateRegisterFormData' | 'resetRegister' | 'setForgotPasswordStep' | 'setForgotPasswordEmail' | 'resetForgotPassword' | 'reset'> = {
  isLoggedIn: false,
  user: null,
  accessToken: null,
  tokenType: null,
  loginType: null,
  token: null,
  register: initialRegisterState,
  forgotPassword: initialForgotPasswordState,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      login: (loginResponse: LoginResponse) => {
        const { result } = loginResponse;
        const userData: User = {
          id: result.id,
          name: result.username,
          email: '', // 응답에 email이 없으므로 빈 문자열로 설정
        };
        
        set({ 
          user: userData, 
          isLoggedIn: true,
          accessToken: result.accessToken,
          token: result.accessToken, // 기존 호환성을 위해 accessToken과 동일하게 설정
          loginType: result.loginType,
        });
      },
      logout: () => {
        set({ 
          user: null, 
          isLoggedIn: false, 
          accessToken: null,
          tokenType: null,
          loginType: null,
          token: null 
        });
      },
      
      // 토큰 갱신 시 AccessToken만 업데이트
      refreshAccessToken: (newAccessToken) => {
        set((state) => ({ 
          ...state,
          accessToken: newAccessToken,
          token: newAccessToken // 기존 호환성을 위해 동일하게 설정
        }));
      },
      
      // 회원가입 액션들
      setRegisterStep: (step) => set((state) => ({
        register: { ...state.register, step }
      })),
      updateRegisterFormData: (data) => set((state) => ({
        register: {
          ...state.register,
          formData: { ...state.register.formData, ...data }
        }
      })),
      resetRegister: () => set(() => ({
        register: initialRegisterState
      })),
      
      // 비밀번호 찾기 액션들
      setForgotPasswordStep: (step) => set((state) => ({
        forgotPassword: { ...state.forgotPassword, step }
      })),
      setForgotPasswordEmail: (email) => set((state) => ({
        forgotPassword: { ...state.forgotPassword, email }
      })),
      resetForgotPassword: () => set(() => ({
        forgotPassword: initialForgotPasswordState
      })),
      
      reset: () => {
        set(initialState as AuthState);
      },
    }),
    {
      name: 'auth-storage', // localStorage에 저장될 때 사용될 키 이름
      // accessToken만 localStorage에 저장하고 refreshToken은 제외
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        user: state.user,
        accessToken: state.accessToken,
        tokenType: state.tokenType,
        loginType: state.loginType,
        token: state.token,
        register: state.register,
        forgotPassword: state.forgotPassword,
      }),
    },
  ),
);

// --- Zustand 스토어의 상태를 초기화하는 유틸리티 함수 ---
// 주로 테스트 환경에서 각 테스트가 독립적으로 실행되도록 보장하기 위해 사용됩니다.
// `beforeEach`나 `afterEach`에서 이 함수를 호출하여 테스트 간의 상태 공유를 방지합니다.
export const resetAuthStore = () => {
  useAuthStore.setState(initialState as AuthState);
};

// 기존 코드와의 호환성을 위한 Export
export const useRegisterStore = () => {
  const register = useAuthStore((state) => state.register);
  const setStep = useAuthStore((state) => state.setRegisterStep);
  const updateFormData = useAuthStore((state) => state.updateRegisterFormData);
  const reset = useAuthStore((state) => state.resetRegister);
  
  return {
    step: register.step,
    formData: register.formData,
    setStep,
    updateFormData,
    reset,
  };
};

export const useForgotPasswordStore = () => {
  const forgotPassword = useAuthStore((state) => state.forgotPassword);
  const setStep = useAuthStore((state) => state.setForgotPasswordStep);
  const setEmail = useAuthStore((state) => state.setForgotPasswordEmail);
  const reset = useAuthStore((state) => state.resetForgotPassword);
  
  return {
    step: forgotPassword.step,
    email: forgotPassword.email,
    setStep,
    setEmail,
    reset,
  };
};
