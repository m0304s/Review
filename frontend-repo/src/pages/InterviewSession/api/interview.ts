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
  SubmitAnswerRequest,
} from '@/shared/types/interview';

// --- OpenVidu Direct API Calls ---
const OPENVIDU_URL = import.meta.env.VITE_OPENVIDU_URL || "https://i13e206.p.ssafy.io:8442/";
const SECRET = import.meta.env.VITE_OPENVIDU_SECRET || "i13e206";
const headers = {
  Authorization: 'Basic ' + btoa('OPENVIDUAPP:' + SECRET),
  'Content-Type': 'application/json',
};

export const createSession = async (sessionId: string) => {
  try {
    const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions`, { customSessionId: sessionId }, { headers });
    return res.data.id;
  } catch (error: any) {
    if (error.response && error.response.status === 409) {
      return sessionId;
    }
    console.error('OpenVidu createSession API 요청 실패:', error);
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

/**
 * 면접 시작 API
 */
export const startInterview = async (params: {
  recruitUuid: string;
  resumeUuid?: string;
  portfolioUuid?: string;
  scriptFileUuid?: string;
  interviewType: string; // 타입을 string으로 변경
}) => {
  const response = await apiClient.post<{ result: StartInterviewResponse }>('/api/interview/start', params);
  return response.result;
};

/**
 * 추가 질문 생성 API
 */
export const generateQuestions = async (interviewUuid: string) => {
  const response = await apiClient.post<{ result: GenerateQuestionsResponse }>('/api/interview/generateQuestions', { interviewUuid });
  return response.result;
};

/**
 * 답변 제출 API
 */
export const submitAnswer = async (params: SubmitAnswerRequest) => {
  // 실제 엔드포인트는 백엔드와 협의 필요
  const response = await apiClient.post('/api/answers/submit', params);
  return response; // result가 없을 수 있으므로 전체 응답 반환
};

/**
 * PT 면접 재시도 API
 */
export const retryPtInterview = async (interviewUuid: string) => {
  const response = await apiClient.get<{ result: RetryPtResponse }>(`/api/interview/pt/retry/${interviewUuid}`);
  return response.result;
};

/**
 * 역량 면접 질문 재시도 API
 */
export const retryCompetencyQuestion = async (questionUuid: string) => {
  const response = await apiClient.get<{ result: RetryCompetencyResponse }>(`/api/interview/competency/retry/${questionUuid}`);
  return response.result;
};

/**
 * 답변 시도 생성 API (OpenVidu 세션 ID 획득)
 */
export const createAnswerAttempt = async (questionUuid: string) => {
  const response = await apiClient.post<{ result: CreateAnswerAttemptResponse }>(`/api/questions/${questionUuid}/attempts`);
  return response.result;
};

/**
 * 녹화 시작 API
 */
export const startRecording = async (sessionId: string) => {
  const response = await apiClient.post<{ result: StartRecordingResponse }>('/api/recordings/start', { sessionId });
  return response.result;
};

/**
 * 녹화 중지 API
 */
export const stopRecording = async (recordingId: string) => {
  const response = await apiClient.post<{ result: StopRecordingResponse }>('/api/recordings/stop', { recordingId });
  return response.result;
};
