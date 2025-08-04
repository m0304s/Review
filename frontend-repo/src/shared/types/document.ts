// src/types/document.ts
export interface Document {
  id: string;                           // documentId → id
  fileName: string;
  fileType: 'resume' | 'portfolio' | 'script'; // script 대신 other
  fileUrl: string;
  uploadDate: string;                   // uploadedAt → uploadDate
}


export interface UploadFileResponse {
  fileUuid: string;
  fileUrl: string;
  uploadedAt: string;
  fileType: string;
}

export interface UploadApiResponse {
  status: number;
  message: string;
  result: UploadFileResponse[];
}
