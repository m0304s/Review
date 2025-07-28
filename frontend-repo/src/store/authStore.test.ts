// src/store/authStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from './authStore';
import { mockUser } from '@/data/mockUserData';

describe('authStore', () => {
  // 각 테스트가 실행되기 전에 스토어의 상태를 초기화합니다.
  beforeEach(() => {
    useAuthStore.getState().reset(); // reset 액션을 스토어에 추가해야 합니다.
  });

  it('should have correct initial state', () => {
    const { isLoggedIn, user, token } = useAuthStore.getState();
    expect(isLoggedIn).toBe(false);
    expect(user).toBeNull();
    expect(token).toBeNull();
  });

  it('should update state on login', () => {
    const fakeToken = 'fake-jwt-token';
    
    // login 액션을 실행합니다.
    useAuthStore.getState().login(mockUser, fakeToken);

    const { isLoggedIn, user, token } = useAuthStore.getState();
    expect(isLoggedIn).toBe(true);
    expect(user).toEqual(mockUser);
    expect(token).toBe(fakeToken);
  });

  it('should reset state on logout', () => {
    // 먼저 로그인 상태로 만듭니다.
    useAuthStore.getState().login(mockUser, 'fake-token');
    
    // logout 액션을 실행합니다.
    useAuthStore.getState().logout();

    const { isLoggedIn, user, token } = useAuthStore.getState();
    expect(isLoggedIn).toBe(false);
    expect(user).toBeNull();
    expect(token).toBeNull();
  });
});
