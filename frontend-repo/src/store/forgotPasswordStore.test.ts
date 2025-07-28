// src/store/forgotPasswordStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useForgotPasswordStore } from './forgotPasswordStore';

describe('forgotPasswordStore', () => {
  const initialState = useForgotPasswordStore.getState();

  beforeEach(() => {
    useForgotPasswordStore.setState(initialState);
  });

  it('should have correct initial state', () => {
    const state = useForgotPasswordStore.getState();
    expect(state.step).toBe(1);
    expect(state.email).toBe('');
  });

  it('should update step with setStep action', () => {
    useForgotPasswordStore.getState().setStep(2);
    expect(useForgotPasswordStore.getState().step).toBe(2);
  });

  it('should update email with setEmail action', () => {
    const newEmail = 'forgot@password.com';
    useForgotPasswordStore.getState().setEmail(newEmail);
    expect(useForgotPasswordStore.getState().email).toBe(newEmail);
  });

  it('should reset the state with reset action', () => {
    useForgotPasswordStore.getState().setStep(2);
    useForgotPasswordStore.getState().setEmail('test@test.com');

    useForgotPasswordStore.getState().reset();

    const state = useForgotPasswordStore.getState();
    expect(state.step).toBe(initialState.step);
    expect(state.email).toBe(initialState.email);
  });
});
