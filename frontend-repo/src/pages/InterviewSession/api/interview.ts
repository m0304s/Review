
import axios from 'axios';
import { interviewDataMap } from '@/pages/InterviewSession/interviewData';
import apiClient from '@/shared/api/client';
import type { InterviewData } from '@/shared/types/interview';

const OPENVIDU_URL = "https://i13e206.p.ssafy.io:8442/";
const SECRET = "i13e206";
const headers = {
  Authorization: 'Basic ' + btoa('OPENVIDUAPP:' + SECRET),
  'Content-Type': 'application/json',
};

export const createSession = async (sessionId: string) => {
  try {
    const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions`,
      { customSessionId: sessionId }, { headers });
    return res.data.id;
  } catch (e: any) {
    // 409(이미 존재)는 정상 재사용 경로
    if (e?.response?.status === 409) return sessionId;
    console.error('OpenVidu createSession 실패:', e);
    throw e;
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

// 사용할 인터뷰 타입 정의 (job: 직무, personality: 인성, pt: PT)
type InterviewType = 'job' | 'personality' | 'pt';

// (한글이 들어올 경우 변환해주는 맵, UI에서 영문 키만 쓰면 불필요)
const typeMap: Record<string, InterviewType> = {
  '직무': 'job',
  '인성': 'personality',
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
