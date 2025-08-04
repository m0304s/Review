export interface UploadFileResponse {
  fileUuid: string;
  fileUrl: string;
  uploadedAt: string;
  fileType: 'script' | 'resume' | 'portfolio' | 'unknown';
}