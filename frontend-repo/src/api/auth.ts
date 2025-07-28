// src/api/auth.ts
import { mockUser, mockAuthResponse } from '../data/mockUserData';
import apiClient from './client';
import type { RegisterFormData } from '@/store/registerStore';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 로그인 API
export const loginAPI = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  // 사용자 요청: test@test.com/123456 계정으로 회원가입 없이 로그인
  if (email === 'test@test.com' && password === '123456') {
    console.log(`✅ Bypassing API for test user: ${email}`);
    return Promise.resolve({
      user: {
        id: 'tester-id',
        name: 'tester',
        email: 'test@test.com',
      },
      token: `mock-jwt-token-for-tester-${Date.now()}`,
    });
  }

  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: loginAPI for ${email}`);
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === 'test@test.com' && password === '1234') {
          resolve(mockAuthResponse);
        } else {
          reject(new Error('이메일 또는 비밀번호가 올바르지 않습니다.'));
        }
      }, 500);
    });
  }

  const response = await apiClient.post('/auth/login', { email, password });
  return response;
};

// 회원가입 API
export const registerAPI = async (formData: RegisterFormData) => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: registerAPI', formData);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: '회원가입이 성공적으로 처리되었습니다.',
        });
      }, 1000);
    });
  }

  const response = await apiClient.post('/auth/register', formData);
  return response;
};

// 비밀번호 재설정 요청 (인증번호 발송) API
export const requestPasswordResetAPI = async (email: string) => {
  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: requestPasswordResetAPI for ${email}`);
    return new Promise((resolve) => {
      setTimeout(() => {
        // 실제로는 이메일로 인증번호를 보냅니다.
        resolve({ success: true, message: '인증번호가 발송되었습니다.' });
      }, 1000);
    });
  }

  const response = await apiClient.post('/auth/forgot-password', { email });
  return response;
};

// 새 비밀번호 설정 API
export const resetPasswordAPI = async ({
  email,
  code,
  password,
}: {
  email: string;
  code: string;
  password: string;
}) => {
  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: resetPasswordAPI for ${email}`);
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 목업에서는 인증번호 '123456'만 성공으로 간주합니다.
        if (code === '123456') {
          resolve({
            success: true,
            message: '비밀번호가 성공적으로 재설정되었습니다.',
          });
        } else {
          reject(new Error('인증번호가 올바르지 않습니다.'));
        }
      }, 1000);
    });
  }

  const response = await apiClient.post('/auth/reset-password', {
    email,
    code,
    password,
  });
  return response;
};

// 회원 탈퇴 API
export const withdrawAPI = async (password: string) => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: withdrawAPI');
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 목업에서는 비밀번호 '1234'를 입력해야만 성공으로 간주합니다.
        if (password === '1234') {
          resolve({
            success: true,
            message: '회원 탈퇴가 성공적으로 처리되었습니다.',
          });
        } else {
          reject(new Error('비밀번호가 올바르지 않습니다.'));
        }
      }, 1000);
    });
  }

  const response = await apiClient.post('/auth/withdraw', { password });
  return response;
};

// 회원 정보 수정 API
export const updateProfileAPI = async (userData: {
  name: string;
  email: string;
}) => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: updateProfileAPI', userData);
    return new Promise((resolve) => {
      setTimeout(() => {
        // 목업에서는 항상 성공한다고 가정하고, 수정된 사용자 정보를 반환합니다.
        resolve({ success: true, user: { ...mockUser, ...userData } });
      }, 1000);
    });
  }

  const response = await apiClient.put('/profile', userData);
  return response;
};

// 비밀번호 변경 API
export const changePasswordAPI = async ({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}) => {
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: changePasswordAPI');
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (currentPassword === '1234') {
          resolve({
            success: true,
            message: '비밀번호가 성공적으로 변경되었습니다.',
          });
        } else {
          reject(new Error('현재 비밀번호가 올바르지 않습니다.'));
        }
      }, 1000);
    });
  }

  const response = await apiClient.post('/profile/change-password', {
    currentPassword,
    newPassword,
  });
  return response;
};
