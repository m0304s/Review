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
