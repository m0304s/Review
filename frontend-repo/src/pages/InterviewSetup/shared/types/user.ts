export interface LoginResponse {
  status: number;
  message: string;
  result: {
    id: string;
    username: string;
    accessToken: string;
    loginType: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  loginType: 'LOCAL' | 'GOOGLE' | 'KAKAO';
}