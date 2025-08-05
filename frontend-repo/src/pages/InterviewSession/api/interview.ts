// src/pages/InterviewSession/api/interview.ts
import axios from 'axios';
import apiClient from '@/shared/api/client';
import type {
  StartInterviewResponse,
  GenerateQuestionsResponse,
  RetryPtResponse,
  RetryCompetencyResponse,
  CreateAnswerAttemptResponse,
  StartRecordingResponse,
  StopRecordingResponse,
} from '@/shared/types/interview';

// --- OpenVidu Direct API Calls ---
// 이 함수들은 백엔드 API가 아닌 OpenVidu 서버와 직접 통신합니다.
const OPENVIDU_URL = import.meta.env.VITE_OPENVIDU_URL || "https://i13e206.p.ssafy.io:8442/";
const SECRET = import.meta.env.VITE_OPENVIDU_SECRET || "i13e206";
const headers = {
  Authorization: 'Basic ' + btoa('OPENVIDUAPP:' + SECRET),
  'Content-Type': 'application/json',
};

export const createSession = async (sessionId: string) => {
  try {
    const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions`, { customSessionId: sessionId }, { headers });
    // 성공적으로 생성되면 세션 ID 반환
    return res.data.id;
  } catch (error: any) {
    // 409 Conflict 에러는 세션이 이미 존재한다는 의미이므로, 에러가 아님
    if (error.response && error.response.status === 409) {
      console.log('세션이 이미 존재합니다. 기존 세션을 사용합니다.');
      // 기존 세션 ID를 그대로 반환
      return sessionId;
    }
    console.error('OpenVidu createSession API 요청 실패:', error);
    // 그 외 다른 에러는 그대로 던짐
    throw error;
  }
};

export const createToken = async (sessionId: string) => {
  try {
    const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`, {}, { headers });
    return res.data.token;
  } catch (error) {
    console.error('OpenVidu createToken API 요청 실패:', error);
    throw error;
  }
};

// --- Backend API Calls (using apiClient) ---
// apiClient의 응답 인터셉터는 전체 응답에서 'data' 객체를 반환합니다.
// 여기서는 'result' 프로퍼티만 추출하여 컴포넌트에서 사용하기 쉽게 만듭니다.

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
 * 답변 시도 생성 API (OpenVidu 세션 ID 획득)
 * @param questionUuid - 답변할 질문의 UUID
 */
export const createAnswerAttempt = async (questionUuid: string) => {
  const response = await apiClient.post<{ result: CreateAnswerAttemptResponse }>(`/api/questions/${questionUuid}/attempts`);
  return response.result;
};

/**
 * 녹화 시작 API
 * @param sessionId - 녹화를 시작할 OpenVidu 세션 ID
 */
export const startRecording = async (sessionId: string) => {
  const response = await apiClient.post<{ result: StartRecordingResponse }>('/api/recordings/start', { sessionId });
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
  // 이 API의 실제 엔드포인트와 요청 본문은 백엔드와 협의가 필요합니다.
  // 여기서는 가상의 엔드포인트로 요청을 보냅니다.
  const response = await apiClient.post('/api/answers/submit', params);
  return response; // 응답은 일단 그대로 반환
};

/**
 * 녹화 중지 API
 * @param recordingId - 중지할 녹화의 ID
 */
export const stopRecording = async (recordingId: string) => {
  const response = await apiClient.post<{ result: StopRecordingResponse }>('/api/recordings/stop', { recordingId });
  return response.result;
};