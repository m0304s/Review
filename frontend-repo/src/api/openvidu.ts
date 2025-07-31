import axios from 'axios';

const OPENVIDU_URL = "https://i13e206.p.ssafy.io:8442/";
const SECRET = "i13e206";
const headers = {
  Authorization: 'Basic ' + btoa('OPENVIDUAPP:' + SECRET),
  'Content-Type': 'application/json',
};

// export const createSession = async (sessionId: string) => {
//   const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions`, { customSessionId: sessionId }, { headers });
//   return res.data.id;
// };
export const createSession = async (sessionId: string) => {
  try {
    const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions`, { customSessionId: sessionId }, { headers });
    return res.data.id;
  } catch (error) {
    console.error('OpenVidu createSession API 요청 실패:', error);
    throw error;
  }
};

// export const createToken = async (sessionId: string) => {
//   const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`, {}, { headers });
//   return res.data.token;
// };

export const createToken = async (sessionId: string) => {
  try {
    const res = await axios.post(`${OPENVIDU_URL}openvidu/api/sessions/${sessionId}/connection`, {}, { headers });
    return res.data.token;
  } catch (error) {
    console.error('OpenVidu createToken API 요청 실패:', error);
    throw error;
  }
};