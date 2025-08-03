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
  file: ApiDocument[]; // 사용자의 문서 목록
}
