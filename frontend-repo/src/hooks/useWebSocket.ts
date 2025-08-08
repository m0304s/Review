// 파일: src/shared/api/websocket.ts
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import type { IMessage } from '@stomp/stompjs';
import { useAuthStore } from '../shared/store/authStore';

export function connectWebSocket(): Client {
  // 1) 토큰 꺼내오기
  
  const { accessToken, userId } = useAuthStore.getState();
  
  console.log('🚀 WebSocket 연결 시작...');
  console.log('🔑 Access Token 존재:', !!accessToken);
  console.log('👤 User ID:', userId);
  console.log('🌐 연결 URL:', 'https://i13e206.p.ssafy.io:8445/ws-stomp');
  
  // 토큰이나 userId가 없으면 경고 로그 출력
  if (!accessToken) {
    console.warn('⚠️ Access Token이 없습니다. 인증에 실패할 수 있습니다.');
  }
  if (!userId) {
    console.warn('⚠️ User ID가 없습니다. 사용자별 메시지 수신에 실패할 수 있습니다.');
  }

  // 2) STOMP 클라이언트 생성
  const stompClient = new Client({
    // SockJS 로 프록시
    webSocketFactory: () => {
      const sockjs = new SockJS('https://i13e206.p.ssafy.io:8445/ws-stomp');
      return sockjs;
    },
    // CONNECT 할 때 보낼 헤더
    connectHeaders: accessToken ? {
      Authorization: `Bearer ${accessToken}`,
    } : {},
    // 디버그 로그 활성화 (연결 문제 해결을 위해)
    debug: (str: string) => {
      console.log('🔍 STOMP Debug:', str);
    },
    // 자동 재시도(원하는 횟수/간격으로 조정 가능)
    reconnectDelay: 5000,
    // Heartbeat 설정 (연결 유지를 위해)
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    // 연결이 성공했을 때 호출
    onConnect: (frame: any) => {
      console.log('✅ STOMP 연결 성공:', frame);

      // 3) 분석 결과(user-queue) 구독
      stompClient.subscribe(
        '/user/queue/analysis-results',
        (message: IMessage) => {
          const result = JSON.parse(message.body);
          console.log('📊 분석 결과 수신:', result);
          // TODO: 상태 관리(store)나 UI 업데이트 로직 추가
        }
      );

      // 4) 전사 결과(user-queue) 구독
      stompClient.subscribe(
        '/user/queue/transcript-results',
        (message: IMessage) => {
          const transcript = JSON.parse(message.body);
          console.log('📝 전사 결과 수신:', transcript);
          // TODO: 상태 관리(store)나 UI 업데이트 로직 추가
        }
      );
    },
    // 연결이 끊어졌을 때 호출
    onDisconnect: (frame: any) => {
      console.log('🔌 STOMP 연결 끊김:', frame);
    },
    // 오류가 발생했을 때 호출
    onStompError: (frame: { headers: { [x: string]: any; }; }) => {
      console.error('❌ STOMP 프로토콜 에러:', frame.headers['message']);
      console.error('❌ STOMP 에러 상세:', frame);
    },
    // WebSocket 단에서 에러가 발생했을 때
    onWebSocketError: (evt: any) => {
      console.error('❌ WebSocket 에러:', evt);
      console.error('❌ WebSocket 에러 타입:', evt.type);
      console.error('❌ WebSocket 연결 URL:', 'https://i13e206.p.ssafy.io:8445/ws-stomp');
    },
    // WebSocket 연결이 끊어졌을 때
    onWebSocketClose: (evt: any) => {
      console.log('🔌 WebSocket 연결 닫힘:', evt);
      console.log('🔌 닫힘 코드:', evt.code, '이유:', evt.reason);
    },
  });

  // 5) 실제 연결 시작
  console.log('🔌 STOMP 클라이언트 활성화 중...');
  stompClient.activate();

  return stompClient;
}
