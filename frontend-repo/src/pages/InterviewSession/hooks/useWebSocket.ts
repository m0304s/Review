// 파일: src/shared/api/websocket.ts
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import type { IMessage } from '@stomp/stompjs';
import { useAuthStore } from '@/shared/store/authStore';

// JWT 디코딩 유틸리티 함수
function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('JWT 파싱 실패:', error);
    return null;
  }
}

export function connectWebSocket(onAnalysisResult?: (answerAttemptId: string) => void): Client {
  // 1) 토큰 꺼내오기
  
  const { accessToken, userId } = useAuthStore.getState();
  
  // JWT에서 userUuid 추출
  let userUuid: string | null = null;
  if (accessToken) {
    const jwtPayload = parseJwt(accessToken);
    userUuid = jwtPayload?.userUuid || jwtPayload?.sub || userId; // userUuid 필드명에 따라 조정
    console.log('🔍 JWT 페이로드:', jwtPayload);
  }
  
  console.log('🚀 WebSocket 연결 시작...');
  console.log('🔑 Access Token 존재:', !!accessToken);
  console.log('👤 User ID:', userId);
  console.log('🆔 User UUID:', userUuid);
  console.log('🌐 연결 URL:', 'https://i13e206.p.ssafy.io:8445/ws-stomp');
  
  // 토큰이나 userUuid가 없으면 경고 로그 출력
  if (!accessToken) {
    console.warn('⚠️ Access Token이 없습니다. 인증에 실패할 수 있습니다.');
  }
  if (!userUuid) {
    console.warn('⚠️ User UUID가 없습니다. 사용자별 메시지 수신에 실패할 수 있습니다.');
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
      console.log('✅ [useWebSocket] STOMP 연결 성공:', frame);
      console.log('✅ [useWebSocket] 콜백 함수 전달 상태:', !!onAnalysisResult);

      // userUuid 기반 사용자별 토픽 구독 (백엔드 방식에 맞춤)
      if (userUuid) {
        console.log('👤 [useWebSocket] 사용자별 토픽 구독 시작. UserUUID:', userUuid);
        console.log('👤 [useWebSocket] 구독할 토픽:', `/topic/users/${userUuid}/analysis-results`);
        
        // 3) 분석 결과 구독 - 백엔드 토픽 형식에 맞춤
        const analysisSubscription = stompClient.subscribe(
          `/topic/users/${userUuid}/analysis-results`,
          (message: IMessage) => {
            console.log('📊 [useWebSocket] Raw 메시지 수신:', message.body);
            const result = JSON.parse(message.body);
            console.log('📊 [useWebSocket] 파싱된 결과:', result);
            console.log('📊 [useWebSocket] 콜백 함수 존재:', !!onAnalysisResult);
            
            // ✅ recordingId를 answerAttemptId로 사용하여 콜백 호출
            const recordingId = result?.recordingId || result?.id || result?.answerAttemptId;
            console.log('📊 [useWebSocket] 추출된 recordingId:', recordingId);
            console.log('📊 [useWebSocket] onAnalysisResult 존재 여부:', !!onAnalysisResult);
            console.log('📊 [useWebSocket] onAnalysisResult 타입:', typeof onAnalysisResult);
            
            if (recordingId && onAnalysisResult) {
              console.log('📊 [useWebSocket] 콜백 호출 시작 - recordingId:', recordingId);
              try {
                onAnalysisResult(recordingId);
                console.log('📊 [useWebSocket] 콜백 호출 성공');
              } catch (error) {
                console.error('📊 [useWebSocket] 콜백 호출 중 에러:', error);
              }
            } else {
              console.warn('⚠️ [useWebSocket] 콜백 호출 조건 불만족:');
              console.warn('  - recordingId:', recordingId);
              console.warn('  - onAnalysisResult 존재:', !!onAnalysisResult);
            }
          }
        );
        console.log('✅ 분석 결과 구독 성공:', analysisSubscription.id);

        // 4) 전사 결과 구독 - 백엔드 토픽 형식에 맞춤
        const transcriptSubscription = stompClient.subscribe(
          `/topic/users/${userUuid}/transcript-results`,
          (message: IMessage) => {
            const transcript = JSON.parse(message.body);
            console.log('📝 전사 결과 수신:', transcript);
            // TODO: 상태 관리(store)나 UI 업데이트 로직 추가
          }
        );
        console.log('✅ 전사 결과 구독 성공:', transcriptSubscription.id);
      } else {
        console.warn('⚠️ UserUUID가 없어서 사용자별 토픽 구독을 할 수 없습니다.');
        
        // // fallback: 브로드캐스트 토픽 구독
        // const analysisSubscription = stompClient.subscribe(
        //   '/topic/analysis-results',
        //   (message: IMessage) => {
        //     const result = JSON.parse(message.body);
        //     console.log('📊 분석 결과 수신 (브로드캐스트):', result);
        //   }
        // );
        
        // const transcriptSubscription = stompClient.subscribe(
        //   '/topic/transcript-results',
        //   (message: IMessage) => {
        //     const transcript = JSON.parse(message.body);
        //     console.log('📝 전사 결과 수신 (브로드캐스트):', transcript);
        //   }
        // );
        
        console.log('✅ 브로드캐스트 토픽 구독 완료');
      }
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
