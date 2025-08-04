// src/api/documents.ts
import apiClient from '@/shared/api/client';
import type { UploadFileResponse, UploadApiResponse } from '@/shared/types/document';

/**
 * 파일을 업로드하는 API
 * @param files - 업로드할 File 객체 배열
 * @param company - 지원한 회사명
 * @param job - 지원 직무
 * @param fileTypes - 각 파일에 해당하는 타입 배열 (script, resume, portfolio)
 * @returns {Promise<UploadFileResponse[]>} - 업로드된 파일 정보 배열
 */


export const uploadFilesAPI = async (
  files: File[],
  company: string,
  job: string,
  fileTypes: ('script' | 'resume' | 'portfolio')[]
): Promise<UploadFileResponse[]> => {
  
  try {
    // FormData로 전송 (multipart/form-data)
    const formData = new FormData();
    formData.append('enterpriseName', company);
    formData.append('position', job);
    
    // 파일들을 하나씩 추가
    files.forEach((file) => {
      formData.append('file', file);
    });
    
    // fileType을 쉼표로 구분된 문자열로 전송
    const fileTypeString = fileTypes.join(', ').toUpperCase();
    formData.append('fileType', fileTypeString);
    
    const response = await apiClient.post('/api/files', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    // client.ts의 응답 인터셉터가 이미 response.data를 반환하므로
    // response는 UploadApiResponse 타입
    return (response as unknown as UploadApiResponse).result;
  } catch (error) {
    console.error('Upload error details:', {
      error
    });
    throw error;
  }
};
