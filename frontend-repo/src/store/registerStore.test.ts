// src/store/registerStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useRegisterStore } from './registerStore';

describe('registerStore', () => {
  const initialState = useRegisterStore.getState();

  // 각 테스트 전에 스토어를 초기 상태로 리셋합니다.
  beforeEach(() => {
    useRegisterStore.setState(initialState);
  });

  it('should have correct initial state', () => {
    const state = useRegisterStore.getState();
    expect(state.step).toBe(1);
    expect(state.formData.email).toBe('');
    expect(state.formData.password).toBe('');
    expect(state.formData.nickname).toBe('');
  });

  it('should update step with setStep action', () => {
    useRegisterStore.getState().setStep(2);
    expect(useRegisterStore.getState().step).toBe(2);
  });

  it('should update formData with updateFormData action', () => {
    const newEmail = 'test@example.com';
    useRegisterStore.getState().updateFormData({ email: newEmail });
    
    const state = useRegisterStore.getState();
    expect(state.formData.email).toBe(newEmail);
    // 다른 값은 변하지 않았는지 확인
    expect(state.formData.nickname).toBe('');
  });

  it('should reset the state with reset action', () => {
    // 상태를 임의로 변경
    useRegisterStore.getState().setStep(3);
    useRegisterStore.getState().updateFormData({ nickname: 'tester' });

    // 리셋 액션 실행
    useRegisterStore.getState().reset();

    // 초기 상태와 같은지 확인
    const state = useRegisterStore.getState();
    expect(state.step).toBe(initialState.step);
    expect(state.formData).toEqual(initialState.formData);
  });
});
