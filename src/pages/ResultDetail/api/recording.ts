import axios from 'axios';
const BASE = "https://i13e206.p.ssafy.io:8445/api/recordings";

export const startRecording = (sessionId: string) => axios.post(`${BASE}/start`, { sessionId });
export const stopRecording = (recordingId: string) => axios.post(`${BASE}/stop`, { recordingId });
