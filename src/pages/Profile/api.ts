// src/api/profile.ts
import apiClient from '@/shared/api/client';
import { mockDocumentsData } from './mockDocumentsData';
import type { ApiResponse, FilePreviewRawResponseData, MyPageData, Document as ApiDocument } from '@/shared/types/document';
import { mockUser } from './mockUserData';

// .env 파일의 VITE_API_MOCKING 값에 따라 목업 활성화 여부 결정
const IS_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

/**
 * (API) 마이페이지에 필요한 모든 데이터를 조회합니다.
 * (프로필, 요약, 파일 목록)
 */
export const getMyPageData = async (): Promise<MyPageData> => {
  if (IS_MOCKING_ENABLED) {
    console.log('✅ Mocking enabled: Returning mock my-page data.');
    // 목업 데이터를 Document[] 타입으로 매핑합니다.
    const mappedFiles: ApiDocument[] = mockDocumentsData.map(doc => ({
      id: doc.fileUuid,
      fileName: `${doc.company}_${doc.job}_${doc.fileType}.pdf`, // 파일 이름 생성 (예시)
      uploadDate: doc.uploadedAt,
      fileType: doc.fileType,
      company: doc.company,
      job: doc.job,
      fileUrl: doc.fileUrl,
    }));

    return Promise.resolve({
      profile: {
        id: mockUser.id.toString(),
        email: mockUser.email,
        username: mockUser.name,
        loginType: 'LOCAL',
      },
      summary: {
        completedInterviewCount: 12,
        totalPracticeSeconds: 14400,
      },
      file: mappedFiles, // 매핑된 데이터 사용
    });
  }
  // 서버 응답이 { result: MyPageData } 형태일 경우 response.data.result,
  // MyPageData 형태일 경우 response.data를 사용합니다.
  try {
    const response = await apiClient.get<ApiResponse<MyPageData>>('/user/mypage');
    const apiResponse = (response as unknown) as ApiResponse<MyPageData>;
    console.log('MyPage API Response:', apiResponse);
    return apiResponse.result;
  } catch (error) {
    console.error('Error fetching my page data:', error);
    throw error;
  }
};

/**
 * (API) 특정 파일을 삭제합니다.
 * @param {string} fileUuid - 삭제할 파일의 UUID
 */
export const deleteFile = async (fileUuid: string): Promise<unknown> => {
  if (IS_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: Deleting file with uuid "${fileUuid}".`);
    const index = mockDocumentsData.findIndex(doc => doc.fileUuid === fileUuid);
    if (index > -1) {
      mockDocumentsData.splice(index, 1);
    }
    return Promise.resolve({
      status: '200',
      message: '파일이 성공적으로 삭제되었습니다.',
      result: {
        fileUuid,
        deletedAt: new Date().toISOString(),
      },
    });
  }
  // axios.delete의 두 번째 인자는 config 객체이며, 본문(body)은 data 속성으로 전달합니다.
  const response = await apiClient.delete('/api/files', {
    data: { fileUuid },
  });
  return response.data;
};

/**
 * (API) 파일 미리보기 URL을 가져옵니다.
 * @param {string} fileUuid - 미리보기할 파일의 UUID
 * @param {'resume' | 'portfolio' | 'script'} fileType - 파일 종류
 */
export const getPreviewUrl = async (
  fileUuid: string,
  fileType: 'resume' | 'portfolio' | 'script'
): Promise<{ url: string }> => {
  if (IS_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: Getting preview URL for ${fileType} with uuid "${fileUuid}".`);
    // 공개된 샘플 PDF URL을 사용하여 실제 미리보기가 가능하도록 수정
    const mockUrl = `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf`;
    return Promise.resolve({ url: mockUrl });
  }

  let endpoint = '';
  switch (fileType) {
    case 'resume':
      endpoint = `/api/resumes/${fileUuid}`;
      break;
    case 'portfolio':
      endpoint = `/api/portfolios/${fileUuid}`;
      break;
    case 'script':
      endpoint = `/api/scripts/${fileUuid}`;
      break;
    default:
      return Promise.reject(new Error('Invalid file type for preview.'));
  }

  const response = await apiClient.get<FilePreviewRawResponseData>(endpoint);
  // 서버 응답에서 'result' 객체 내에 URL이 있는지 확인합니다。
  const apiResponse = (response as unknown) as FilePreviewRawResponseData;
  const result = apiResponse.result;
  const url = result?.resumeUrl || result?.portfolioUrl || result?.scriptUrl;

  if (!url) {
    return Promise.reject(new Error('Preview URL not found in API response.'));
  }
  
  return { url };
};