// src/data/mockUserData.ts
import type { User } from '@/shared/types/user';

export const mockUser: User = {
  id: 1,
  name: '박희재',
  email: 'test@test.com',
  password: 'testpassword123!', // 목업용 비밀번호
};

export const mockAuthResponse = {
  status: 200,
  message: '로그인에 성공하였습니다',
  result: {
    accessToken: `mock-jwt-token-for-user-${mockUser.id}-${Date.now()}`,
    refreshToken: `mock-refresh-token-for-user-${mockUser.id}-${Date.now()}`,
    tokenType: 'bearer',
    userInfo: {
      id: mockUser.id.toString(),
      username: mockUser.name,
    },
    loginType: 'local',
  },
};
