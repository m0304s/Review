// src/types/document.ts
export interface Document {
  id: string;                           // documentId → id
  fileName: string;
  fileType: 'resume' | 'portfolio' | 'script';
  fileUrl: string;
  uploadDate: string;                   // uploadedAt → uploadDate
}

// API 응답에서 오는 문서 데이터 타입
export interface ApiDocument {
  fileUuid: string;
  fileType: 'resume' | 'portfolio' | 'script';
  company: string;
  job: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface UploadFileResponse {
  fileUuid: string;
  fileUrl: string;
  uploadedAt: string;
  fileType: 'script' | 'resume' | 'portfolio' | 'unknown';
}


// 마이페이지 데이터 타입
export interface MyPageData {
  profile: {
    id: string;
    email: string;
    username: string;
    loginType: 'LOCAL' | 'KAKAO' | 'NAVER' | 'GOOGLE';
  };
  summary: {
    completedInterviewCount: number;
    totalPracticeSeconds: number;
  };
  file: Document[];
}

// --- API 응답을 위한 범용 타입 ---

// 모든 API 응답의 기본 구조
export interface ApiResponse<T> {
  status: string;
  message: string;
  result: T;
}

// 파일 미리보기 API의 원시 응답 데이터 구조
export interface FilePreviewRawResponseData {
  status: string;
  message: string;
  result: {
    resumeUrl?: string;
    portfolioUrl?: string;
    scriptUrl?: string;
  } | null;
}
