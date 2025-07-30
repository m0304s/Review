// src/data/mockUserData.ts
import type { User } from '@/types/user';

export const mockUser: User = {
  id: 1,
  name: '박희재',
  email: 'test@test.com',
};

export const mockAuthResponse = {
  user: mockUser,
  token: `mock-jwt-token-for-user-${mockUser.id}-${Date.now()}`,
};
