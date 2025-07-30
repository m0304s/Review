// src/types/document.ts

// API 명세 기준 파일 타입
export interface ApiDocument {
  fileUuid: string;
  fileType: 'resume' | 'portfolio' | 'script';
  company: string;
  job: string;
  fileUrl: string;
  uploadedAt: string; // ISO 8601 형식
}

// 마이페이지 조회 API 전체 응답 타입
export interface MyPageData {
  profile: {
    id: string;
    email: string;
    username: string;
    loginType: string;
  };
  summary: {
    completedInterviewCount: number;
    totalPracticeSeconds: number;
  };
  file: ApiDocument[];
}

// 컴포넌트 내부에서 사용되던 기존 타입 (참고용으로 유지)
export interface Document {
  id: string;
  fileName: string;
  fileType: 'resume' | 'portfolio' | 'script';
  fileUrl: string;
  uploadDate: string;
}

export interface UploadFileResponse {
  fileUuid: string;
  fileUrl: string;
  uploadedAt: string;
  fileType: 'script' | 'resume' | 'portfolio' | 'unknown';
}
