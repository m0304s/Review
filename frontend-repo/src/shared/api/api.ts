export interface ApiResponse<T> {
  status: string;   // 예: 'SUCCESS' | 'FAIL'
  message?: string;
  result: T;
}
