// src/pages/InterviewSession/api/interview.ts
import apiClient from '@/shared/api/client';
import type {
  StartInterviewResponse,
  GenerateQuestionsResponse,
  RetryPtResponse,
  RetryCompetencyResponse,
  StartRecordingResponse,
  StopRecordingResponse,
  OpenViduTokenResponse,
} from '@/shared/types/interview';


/**
 * OpenVidu 세션에 접속하기 위한 토큰을 백엔드로부터 받아오는 API
 * @param sessionId - 토큰을 발급받을 세션의 ID
 * @returns {Promise<OpenViduTokenResponse>} - OpenVidu 접속 토큰 정보
 */
export const getOpenViduToken = async (sessionId: string): Promise<OpenViduTokenResponse> => {
  // 이 API의 실제 엔드포인트는 백엔드와 협의가 필요합니다.
  // 여기서는 가상의 엔드포인트로 요청을 보냅니다.
  const response = await apiClient.post<{ result: OpenViduTokenResponse }>(`/api/openvidu/tokens`, { sessionId });
  return response.result;
};


// --- Backend API Calls (using apiClient) ---

/**
 * 면접 시작 API
 * @param params - 면접 시작에 필요한 파라미터 (면접 종류, 관련 파일 UUID 등)
 * @returns 면접 UUID와 첫 질문 정보
 */
export const startInterview = async (params: {
  recruitUuid: string;
  resumeUuid?: string;
  portfolioUuid?: string;
  scriptFileUuid?: string;
  interviewType: 'TENACITY' | 'JOB' | 'PT';
}) => {
  const response = await apiClient.post<{ result: StartInterviewResponse }>('/api/interview/start', params);
  return response.result;
};

/**
 * 추가 질문 생성 API
 * @param interviewUuid - 현재 진행 중인 면접의 UUID
 */
export const generateQuestions = async (interviewUuid: string) => {
  const response = await apiClient.post<{ result: GenerateQuestionsResponse }>('/api/interview/generateQuestions', { interviewUuid });
  return response.result;
};

/**
 * PT 면접 재시도 API
 * @param interviewUuid - 재시도할 PT 면접의 UUID
 */
export const retryPtInterview = async (interviewUuid: string) => {
  const response = await apiClient.get<{ result: RetryPtResponse }>(`/api/interview/pt/retry/${interviewUuid}`);
  return response.result;
};

/**
 * 역량 면접 질문 재시도 API
 * @param questionUuid - 재시도할 질문의 UUID
 */
export const retryCompetencyQuestion = async (questionUuid: string) => {
  const response = await apiClient.get<{ result: RetryCompetencyResponse }>(`/api/interview/competency/retry/${questionUuid}`);
  return response.result;
};

/**
 * 녹화 시작 API
 * @param interviewId - 녹화를 시작할 면접의 UUID
 */
export const startRecording = async (interviewId: string): Promise<StartRecordingResponse> => {
  const response = await apiClient.post<{ result: StartRecordingResponse }>('/api/recordings/start', { interviewId });
  return response.result;
};

/**
 * 답변 제출 API (가정된 엔드포인트)
 * @param params - 답변 제출에 필요한 데이터
 */
export const submitAnswer = async (params: {
  interviewUuid: string;
  questionUuid: string;
  recordingId: string;
}) => {
  const response = await apiClient.post('/api/answers/submit', params);
  return response;
};

/**
 * 녹화 중지 API
 * @param recordingId - 중지할 녹화의 ID
 */
export const stopRecording = async (recordingId: string) => {
  const response = await apiClient.post<{ result: StopRecordingResponse }>('/api/recordings/stop', { recordingId });
  return response.result;
};
