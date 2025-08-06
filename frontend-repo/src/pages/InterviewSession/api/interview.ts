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
    console.log('=== OpenVidu 세션 생성 시작 ===');
    console.log('요청 URL:', `${OPENVIDU_URL}openvidu/api/sessions`);
    console.log('요청 데이터:', { customSessionId: sessionId });
    
    const res = await axios.post<{ id: string }>(
      `${OPENVIDU_URL}openvidu/api/sessions`, 
      { customSessionId: sessionId }, 
      { 
        headers: { 
          'Authorization': 'Basic ' + btoa('OPENVIDUAPP:' + SECRET), 
          'Content-Type': 'application/json' 
        },
        timeout: 60000 // 60초로 늘림
      }
    );
    
    console.log('=== OpenVidu 세션 생성 성공 ===');
    console.log('응답 데이터:', res.data);
    
    return res.data.id;
  } catch (error) {
    const axiosError = error as AxiosError;
    if (axiosError.response && axiosError.response.status === 409) {
      console.log('세션이 이미 존재합니다. 기존 세션 ID 반환:', sessionId);
      return sessionId;
    }
    console.error('=== OpenVidu 세션 생성 실패 ===');
    console.error('에러 객체:', error);
    if (axios.isAxiosError(error)) {
      console.error('에러 상태:', error.response?.status);
      console.error('에러 데이터:', error.response?.data);
      console.error('에러 메시지:', error.message);
    }
    throw error;
  }
};

export const createToken = async (sessionId: string): Promise<string> => {
  try {
    console.log('=== OpenVidu 토큰 생성 시작 ===');
    console.log('요청 URL:', `${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`);
    
    const res = await axios.post<{ token: string }>(
      `${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`, 
      {}, 
      { 
        headers: { 
          'Authorization': 'Basic ' + btoa('OPENVIDUAPP:' + SECRET), 
          'Content-Type': 'application/json' 
        },
        timeout: 60000 // 60초로 늘림
      }
    );
    
    console.log('=== OpenVidu 토큰 생성 성공 ===');
    console.log('응답 데이터:', res.data);
    
    return res.data.token;
  } catch (error) {
    console.error('=== OpenVidu 토큰 생성 실패 ===');
    console.error('에러 객체:', error);
    if (axios.isAxiosError(error)) {
      console.error('에러 상태:', error.response?.status);
      console.error('에러 데이터:', error.response?.data);
      console.error('에러 메시지:', error.message);
    }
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
  resumeUuid: string;
  portfolioUuid?: string;
  scriptFileUuid?: string;
  interviewType: string;
}): Promise<StartInterviewResponse> => {
  console.log('=== 면접 시작 API 요청 ===');
  console.log('요청 URL:', '/api/interview/start');
  console.log('요청 파라미터:', params);
  console.log('요청 헤더:', apiClient.defaults.headers);
  
  try {
    const response = (await apiClient.post<ApiResponse<StartInterviewResponse>>('/api/interview/start', params)) as unknown as ApiResponse<StartInterviewResponse>;
    console.log('=== 면접 시작 API 응답 성공 ===');
    console.log('전체 응답:', response);
    console.log('응답 result:', response.result);
    return response.result;
  } catch (error) {
    console.log('=== 면접 시작 API 응답 실패 ===');
    console.error('에러 객체:', error);
    if (error instanceof Error) {
      console.error('에러 메시지:', error.message);
    }
    if (axios.isAxiosError(error)) {
      console.error('에러 상태:', error.response?.status);
      console.error('에러 데이터:', error.response?.data);
      console.error('에러 헤더:', error.response?.headers);
    }
    throw error;
  }
};

/**
 * 추가 질문 생성 API
 */
export const generateQuestions = async (interviewUuid: string): Promise<GenerateQuestionsResponse> => {
  const response = (await apiClient.post<ApiResponse<GenerateQuestionsResponse>>('/api/interview/generateQuestions', { interviewUuid })) as unknown as ApiResponse<GenerateQuestionsResponse>;
  return response.result;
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
export const startRecording = async (questionUuid: string): Promise<any> => {
  const response = await apiClient.post('/api/recordings/start', { interviewId: questionUuid });
  return response;
};

/**
 * 녹화 중지 API
 */
export const stopRecording = async (recordingId: string): Promise<StopRecordingResponse> => {
  const response = (await apiClient.post<ApiResponse<StopRecordingResponse>>('/api/recordings/stop', { recordingId })) as unknown as ApiResponse<StopRecordingResponse>;
  return response.result;
};