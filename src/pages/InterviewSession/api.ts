import axios from 'axios';
import apiClient from '@/shared/api/client';
import { interviewDataMap } from './interviewData';
import type { InterviewData } from '@/shared/types/interview';

const OPENVIDU_URL = "https://i13e206.p.ssafy.io:8442/";
const SECRET = "i13e206";
const headers = {
  Authorization: 'Basic ' + btoa('OPENVIDUAPP:' + SECRET),
  'Content-Type': 'application/json',
};

export const createSession = async (sessionId: string) => {
  const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions`, { customSessionId: sessionId }, { headers });
  return res.data.id;
};

export const createToken = async (sessionId: string) => {
  const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`, {}, { headers });
  return res.data.token;
};

// 면접 질문 API
type InterviewType = 'job' | 'personality' | 'pt';

const typeMap: Record<string, InterviewType> = {
  '직무': 'job',
  '인성': 'personality',
  'pt': 'pt',
  'PT': 'pt',
};

const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

export const getInterviewQuestionsAPI = async (
  type: InterviewType | string
): Promise<InterviewData> => {
  const safeType: InterviewType =
    (typeMap[type] as InterviewType) ||
    (['job', 'personality', 'pt'].includes(type) ? (type as InterviewType) : 'job');

  if (API_MOCKING_ENABLED) {
    console.log(`✅ Mocking enabled: getInterviewQuestionsAPI for type "${safeType}"`);
    const data = interviewDataMap[safeType] || interviewDataMap['job'];
    return new Promise(resolve => {
      setTimeout(() => resolve(data), 300);
    });
  }

  const response = await apiClient.get<InterviewData>('/interview/questions', {
    params: { type: safeType }
  });
  return response; // apiClient가 이미 .data를 반환하도록 설정됨
};