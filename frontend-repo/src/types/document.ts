// src/types/document.ts
export interface Document {
  id: string;
  fileName: string;
  fileType: 'resume' | 'portfolio' | 'other';
  uploadDate: string;
  fileUrl: string;
}
