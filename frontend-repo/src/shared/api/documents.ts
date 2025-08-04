// src/api/documents.ts
import apiClient from '@/shared/api/client';
import type { UploadFileResponse } from '@/shared/types/document';

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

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
  if (API_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: uploadFilesAPI');
    return new Promise(resolve => {
      setTimeout(() => {
        const mockResponses: UploadFileResponse[] = files.map((file, index) => ({
          fileUuid: `mock-uuid-${file.name}-${Date.now()}-${index}`,
          fileUrl: `mock-url-${file.name}`,
          uploadedAt: new Date().toISOString(),
          fileType: fileTypes[index] || 'unknown',
        }));
        resolve(mockResponses);
      }, 500);
    });
  }

  const formData = new FormData();
  files.forEach((file, index) => {
    formData.append('file[]', file);
    formData.append('fileType[]', fileTypes[index]);
  });
  formData.append('company', company);
  formData.append('job', job);

  // apiClient는 기본적으로 application/json을 처리하지만, FormData를 보내면 자동으로 multipart/form-data로 설정됩니다.
  // Authorization 헤더는 apiClient의 인터셉터에서 처리될 것으로 가정합니다.
  const response = await apiClient.post<UploadFileResponse[]>('/documents/upload', formData); // TODO: 실제 API 엔드포인트 확인 필요
  return response.data;
};
