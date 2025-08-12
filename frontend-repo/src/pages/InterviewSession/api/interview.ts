
import apiClient from '@/shared/api/client';
import type { InterviewData } from '@/shared/types/interview';
import { interviewDataMap } from '@/pages/InterviewSession/interviewData';

// 사용할 인터뷰 타입 정의 (job: 직무, personality: 인성, pt: PT)
type InterviewType = 'job' | 'personality' | 'pt';

// (한글이 들어올 경우 변환해주는 맵, UI에서 영문 키만 쓰면 불필요)
const typeMap: Record<string, InterviewType> = {
  '직무': 'job',
  '인성': 'personality',
  'behavioral': 'personality', 
  'personality': 'personality', 
  'pt': 'pt',
  'PT': 'pt',
};

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 면접 질문 목록을 가져오는 API
export const getInterviewQuestionsAPI = async (
  type: InterviewType | string
): Promise<InterviewData> => {
  // 한글 또는 잘못된 키 방지용 변환 처리
  const safeType: InterviewType =
    (typeMap[type] as InterviewType) ||
    (['job', 'personality', 'pt'].includes(type) ? (type as InterviewType) : 'job');

  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: getInterviewQuestionsAPI for type "${safeType}"`);
    // 타입이 없을 경우 기본값('job') 사용
    const data = interviewDataMap[safeType] || interviewDataMap['job'];
    return new Promise(resolve => {
      setTimeout(() => resolve(data), 300);
    });
  }

  // 실제 API 호출
  const response = await apiClient.get<InterviewData>('/api/interview/questions', {
  params: { type: safeType }
  });
  return response.data;
};

/**
 * 녹화 시작 API
 */
export const startRecording = async (interviewId: string): Promise<{ recordingId: string; id: string }> => {
  console.log('=== startRecording 함수 호출 ===');
  console.log('전달된 interviewId:', interviewId);
  
  try {
    console.log('=== API 요청 정보 ===');
    const url = '/api/recordings/start'; // apiClient는 baseURL을 포함하므로 경로만 명시
    console.log('URL:', url);
    console.log('데이터:', { interviewId });
    
    // axios 대신 apiClient 사용
    const response = await apiClient.post(
      url,
      { interviewId }, // interviewId만 전송
      {
        withCredentials: true,
        headers: {
          // apiClient 인터셉터가 자동으로 헤더를 추가하므로 여기서 설정할 필요 없음
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      }
    );
    
    console.log('=== startRecording 성공 ===');
    // apiClient는 응답 데이터만 반환하므로 .data를 붙일 필요 없음
    console.log('응답:', response); 
    return response as unknown as { recordingId: string; id: string };
  } catch (error) {
    console.error('=== startRecording 실패 ===');
    console.error('에러:', error);
    throw error;
  }
};

/**
 * 녹화 중지 API
 */
export const stopRecording = async (recordingId: string): Promise<{ interviewUuid: string }> => {
  console.log('=== stopRecording 함수 호출 ===');
  console.log('recordingId:', recordingId);

  try {
    console.log('=== API 요청 정보 (중지) ===');
    const url = '/api/recordings/stop';
    console.log('URL:', url);
    console.log('데이터:', { recordingId });

    const response = await apiClient.post(
      url,
      { recordingId },
      {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      }
    );

    console.log('=== stopRecording 성공 ===');
    console.log('응답:', response);
    return response as unknown as { interviewUuid: string };
  } catch (error) {
    console.error('=== stopRecording 실패 ===');
    console.error('에러:', error);
    throw error;
  }
};
