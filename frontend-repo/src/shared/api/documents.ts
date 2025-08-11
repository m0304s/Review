// src/api/documents.ts
import apiClient from '@/shared/api/client';
import { useAuthStore } from '@/shared/store/authStore';
import type { UploadFileResponse, Document as UserFile } from '@/shared/types/document';

/**
 * 파일을 업로드하는 API (백엔드 DTO에 맞춰 최종 수정)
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
    const formData = new FormData();

    // 1. 백엔드 FileRequestDto에 맞춰 FormData 구성
    formData.append('enterpriseName', company);
    formData.append('position', job);
    
    files.forEach((file) => {
      formData.append('file', file); // 키를 'file'로 변경
    });
    
    fileTypes.forEach(type => {
      formData.append('fileType', type.toUpperCase()); // 서버는 대문자를 기대
    });

    // 2. AuthStore에서 직접 accessToken을 가져와 헤더에 수동으로 추가
    const { accessToken } = useAuthStore.getState();
    if (!accessToken) {
      throw new Error('인증 토큰이 없어 파일 업로드를 진행할 수 없습니다.');
    }

    console.log('Sending FormData to match Backend DTO:', {
      enterpriseName: company,
      position: job,
      files: files.map(f => f.name),
      fileTypes: fileTypes.map(t => t.toUpperCase()),
    });
    
    const response = await apiClient.post('/api/files', formData, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        // 'Content-Type'은 axios가 FormData를 보고 자동으로 설정
      },
    });

    // 백엔드 응답은 result 필드 없이 바로 데이터가 올 수 있으므로, 응답 전체를 반환하도록 수정
    return response as unknown as UploadFileResponse[];
    
  } catch (error) {
    console.error('Upload error details:', { error });
    throw error;
  }
};

// --- getUserDocumentsAPI 함수 (변경 없음) ---
interface MyPageData {
  file: UserFile[];
}
interface ApiResponse<T> {
  status: string;
  message: string;
  result: T;
}

export const getUserDocumentsAPI = async (): Promise<UserFile[]> => {
  const response = (await apiClient.get<ApiResponse<MyPageData>>(
    '/api/user/mypage',
  )) as unknown as ApiResponse<MyPageData>;

  if (response && response.result && Array.isArray(response.result.file)) {
    return response.result.file;
  }
  
  return [];
};
