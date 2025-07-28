// src/store/registerStore.ts
import { create } from 'zustand';

// 회원가입 폼에서 관리할 데이터 타입
interface RegisterFormData {
  email: string;
  password: string;
  nickname: string;
  // 추가적인 필드가 있다면 여기에 정의
}

// 스토어의 상태(state)와 액션(actions) 타입
interface RegisterState {
  step: number;
  formData: RegisterFormData;
  setStep: (step: number) => void;
  updateFormData: (data: Partial<RegisterFormData>) => void;
  reset: () => void;
}

const initialState: { step: number; formData: RegisterFormData } = {
  step: 1,
  formData: {
    email: '',
    password: '',
    nickname: '',
  },
};

export const useRegisterStore = create<RegisterState>((set) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  updateFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),
  reset: () => set(initialState),
}));
