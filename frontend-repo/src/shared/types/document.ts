// src/types/document.ts
export interface Document {
  fileUuid: string;
  fileType: 'resume' | 'portfolio' | 'script';
  company: string;
  job: string;
  fileUrl: string;
  uploadedAt: string;
}
