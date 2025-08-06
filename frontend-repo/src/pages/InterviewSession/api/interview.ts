// src/pages/InterviewSession/api/interview.ts
import axios, { AxiosError } from 'axios';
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

export const createSession = async (sessionId: string): Promise<string> => {
  try {
    const res = await axios.post<{ id: string }>(`${OPENVIDU_URL}openvidu/api/sessions`, { customSessionId: sessionId }, { headers });
    return res.data.id;
  } catch (error) {
    const axiosError = error as AxiosError;
    if (axiosError.response && axiosError.response.status === 409) {
      return sessionId;
    }
    console.error('OpenVidu createSession API 요청 실패:', error);
    throw error;
  }
};

export const createToken = async (sessionId: string): Promise<string> => {
  try {
    const res = await axios.post<{ token: string }>(`${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`, {}, { headers });
    return res.data.token;
  } catch (error) {
    console.error('OpenVidu createToken API 요청 실패:', error);
    throw error;
  }
};

// --- Backend API Calls (using apiClient) ---

// API 응답의 공통적인 구조를 위한 타입
interface ApiResponse<T> {
  result: T;
  // status, message 등 다른 필드가 있다면 여기에 추가
}

/**
 * 면접 시작 API
 */
export const startInterview = async (params: {
  recruitUuid: string;
  resumeUuid?: string;
  portfolioUuid?: string;
  scriptFileUuid?: string;
  interviewType: string;
}): Promise<StartInterviewResponse> => {
  const response = (await apiClient.post<ApiResponse<StartInterviewResponse>>('/api/interview/start', params)) as unknown as ApiResponse<StartInterviewResponse>;
  return response.result;
};

/**
 * 추가 질문 생성 API
 */
export const generateQuestions = async (interviewUuid: string): Promise<GenerateQuestionsResponse> => {
  const response = (await apiClient.post<ApiResponse<GenerateQuestionsResponse>>('/api/interview/generateQuestions', { interviewUuid })) as unknown as ApiResponse<GenerateQuestionsResponse>;
  return response.result;
};

/**
 * 답변 제출 API
 */
export const submitAnswer = async (params: SubmitAnswerRequest) => {
  const response = await apiClient.post('/api/answers/submit', params);
  return response; // 이 API는 result를 반환하지 않을 수 있으므로 그대로 반환
};

/**
 * PT 면접 재시도 API
 */
export const retryPtInterview = async (interviewUuid: string): Promise<RetryPtResponse> => {
  const response = (await apiClient.get<ApiResponse<RetryPtResponse>>(`/api/interview/pt/retry/${interviewUuid}`)) as unknown as ApiResponse<RetryPtResponse>;
  return response.result;
};

/**
 * 역량 면접 질문 재시도 API
 */
export const retryCompetencyQuestion = async (questionUuid: string): Promise<RetryCompetencyResponse> => {
  const response = (await apiClient.get<ApiResponse<RetryCompetencyResponse>>(`/api/interview/competency/retry/${questionUuid}`)) as unknown as ApiResponse<RetryCompetencyResponse>;
  return response.result;
};

/**
 * 답변 시도 생성 API (OpenVidu 세션 ID 획득)
 */
export const createAnswerAttempt = async (questionUuid: string): Promise<CreateAnswerAttemptResponse> => {
  const response = (await apiClient.post<ApiResponse<CreateAnswerAttemptResponse>>(`/api/questions/${questionUuid}/attempts`)) as unknown as ApiResponse<CreateAnswerAttemptResponse>;
  return response.result;
};

/**
 * 녹화 시작 API
 */
export const startRecording = async (sessionId: string): Promise<StartRecordingResponse> => {
  const response = (await apiClient.post<ApiResponse<StartRecordingResponse>>('/api/recordings/start', { sessionId })) as unknown as ApiResponse<StartRecordingResponse>;
  return response.result;
};

/**
 * 녹화 중지 API
 */
export const stopRecording = async (recordingId: string): Promise<StopRecordingResponse> => {
  const response = (await apiClient.post<ApiResponse<StopRecordingResponse>>('/api/recordings/stop', { recordingId })) as unknown as ApiResponse<StopRecordingResponse>;
  return response.result;
};