// src/data/mockUserData.ts
import type { User } from '@/types/user';

export const mockUser: User = {
  id: 1,
  name: '박현준',
  email: 'test@test.com',
  profileImageUrl: 'https://via.placeholder.com/150',
};

export const mockAuthResponse = {
  user: mockUser,
  token: `mock-jwt-token-for-user-${mockUser.id}-${Date.now()}`,
};
