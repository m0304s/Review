// src/store/forgotPasswordStore.ts
import { create } from 'zustand';

interface ForgotPasswordState {
  step: number;
  email: string;
  setStep: (step: number) => void;
  setEmail: (email: string) => void;
  reset: () => void;
}

const initialState = {
  step: 1,
  email: '',
};

export const useForgotPasswordStore = create<ForgotPasswordState>((set) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  setEmail: (email) => set({ email }),
  reset: () => set(initialState),
}));
