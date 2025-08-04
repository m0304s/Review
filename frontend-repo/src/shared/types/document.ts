// src/shared/types/document.ts

export interface Document {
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
  fileType: 'script' | 'resume' | 'portfolio' | 'unknown'; // 가능하다면 union 타입 지정
}
