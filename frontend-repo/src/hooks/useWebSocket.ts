import { useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { CompatClient, Stomp } from '@stomp/stompjs';

// 구독 경로 생성 함수
const getAnalysisResultSubUrl = (uuid: string) => `/topic/analysis-result/${uuid}`;
const getTranscriptSubUrl = (uuid: string) => `/topic/transcript/${uuid}`;

/**
 * 웹소켓 연결 및 STOMP 클라이언트 관리를 위한 커스텀 훅
 *
 * @param interviewUuid - 면접 세션 UUID
 * @param onAnalysisResult -
 *  분석 결과 수신 시 호출될 콜백 함수
 * @param onTranscript - 전사 결과 수신 시 호출될 콜백 함수
 */
export const useWebSocket = (
  interviewUuid: string | null,
  onAnalysisResult: (data: any) => void,
  onTranscript: (data: any) => void,
) => {
  const stompClient = useRef<CompatClient | null>(null);

    useEffect(() => {
    if (!interviewUuid) {
      console.log('WebSocket 연결에 필요한 interviewUuid가 없어 연결을 시도하지 않습니다.');
      return;
    }

    const socket = new SockJS("https://i13e206.p.ssafy.io:8445/ws-stomp");
    const client = Stomp.over(socket);
    stompClient.current = client;

    client.connect(
      {},
      () => {
        console.log('✅ STOMP 연결 성공');

        // 분석 결과 구독
        client.subscribe(getAnalysisResultSubUrl(interviewUuid), (message) => {
          try {
            const payload = JSON.parse(message.body);
            console.log('[받음] 분석 결과:', payload);
            onAnalysisResult(payload);
          } catch (error) {
            console.error('분석 결과 파싱 오류:', error);
          }
        });

        // 전사 결과 구독
        client.subscribe(getTranscriptSubUrl(interviewUuid), (message) => {
          try {
            const payload = JSON.parse(message.body);
            console.log('[받음] 전사 결과:', payload);
            onTranscript(payload);
          } catch (error) {
            console.error('전사 결과 파싱 오류:', error);
          }
        });
      },
      (error: any) => {
        console.error('STOMP 연결 오류:', error);
      },
    );

    return () => {
      if (client.connected) {
        client.disconnect(() => {
          console.log('⏹️ STOMP 연결 종료');
        });
      }
    };
  }, [onAnalysisResult, onTranscript]);

  return {};
};
