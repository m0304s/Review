
import axios, { AxiosError } from 'axios';

const OPENVIDU_URL = "https://i13e206.p.ssafy.io:8442/";
const SECRET = "i13e206";
const headers = {
  Authorization: 'Basic ' + btoa('OPENVIDUAPP:' + SECRET),
  'Content-Type': 'application/json',
};

/**
 * OpenVidu 세션을 생성하거나 기존 세션을 가져옵니다.
 * @param sessionId - 생성할 세션의 고유 ID
 * @returns 세션 ID
 */
export const createSession = async (sessionId: string): Promise<string> => {
  try {
    await axios.post(
      `${OPENVIDU_URL}openvidu/api/sessions`,
      { customSessionId: sessionId },
      { headers, timeout: 60000 }
    );
    return sessionId;
  } catch (error) {
    const axiosError = error as AxiosError;
    // 409 Conflict는 세션이 이미 존재함을 의미하므로 정상 처리
    if (axiosError.response && axiosError.response.status === 409) {
      return sessionId;
    }
    console.error('OpenVidu 세션 생성 실패:', error);
    throw error;
  }
};

/**
 * 지정된 세션에 연결하기 위한 토큰을 생성합니다.
 * @param sessionId - 토큰을 생성할 세션의 ID
 * @returns 연결 토큰
 */
export const createToken = async (sessionId: string): Promise<string> => {
  try {
    const res = await axios.post(
      `${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`,
      {},
      { headers, timeout: 60000 }
    );
    return res.data.token;
  } catch (error) {
    console.error('OpenVidu 토큰 생성 실패:', error);
    throw error;
  }
};
