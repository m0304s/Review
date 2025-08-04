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

  // 파일을 Base64로 인코딩하는 함수
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // data:image/png;base64,iVBORw0KGgoA... 형태에서 base64 부분만 추출
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  // 모든 파일을 Base64로 변환
  const base64Files = await Promise.all(files.map(file => fileToBase64(file)));
  
  // JSON 형태로 데이터 구성 (task.md 요구사항에 맞춤)
  const requestData = {
    enterpriseName: company,
    position: job,
    file: base64Files,
    fileType: fileTypes
  };
  
  console.log('Request data:', requestData);
  
  // 현재 인증 상태 확인
  const authStore = (await import('@/shared/store/authStore')).useAuthStore;
  const { accessToken, isLoggedIn } = authStore.getState();
  console.log('Auth status:', { isLoggedIn, hasToken: !!accessToken });
  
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
    
    console.log('Sending FormData:', {
      enterpriseName: company,
      position: job,
      files: files.map(f => f.name),
      fileType: fileTypeString
    });
    
    const response = await apiClient.post('/api/files', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Upload error details:', {
      error,
      authStatus: { isLoggedIn, hasToken: !!accessToken },
      requestData: { ...requestData, file: 'Base64 files (hidden for brevity)' }
    });
    throw error;
  }
};
