import { useState, useRef, useEffect, useCallback } from 'react';
import { OpenVidu, Session, Publisher, Subscriber } from 'openvidu-browser';
import { createSession, createToken } from '@/pages/InterviewSession/api/interview';

/** 토큰에 /openvidu 경로만 주입. 쿼리는 그대로 유지 */
// function fixOpenViduToken(raw: string) {
//   try {
//     if (raw.includes('/openvidu')) return raw;
//     return raw.replace(/^(wss:\/\/[^?]+)\?/, '$1/openvidu?');
//   } catch {
//     return raw;
//   }
// }

export function useOpenVidu(
  mySessionId: string, 
  myUserName: string
) {
  /** 1) 단 한 번만 만들도록 ref를 null로 시작 */
  const ovRef = useRef<OpenVidu | null>(null);
  const joiningRef = useRef<boolean>(false); // 중복 호출 방지
  const mountedRef = useRef<boolean>(true); // 컴포넌트가 마운트되었는지 확인
  const cleanupRef = useRef<boolean>(false); // 정리 중인지 확인
  const currentSessionIdRef = useRef<string | undefined>(undefined); // 현재 세션 ID 저장
  const onSessionConnectedRef = useRef<((sessionId: string) => void) | null>(null); // 콜백 ref

  const [session,     setSession]     = useState<Session   | null>(null);
  const [publisher,   setPublisher]   = useState<Publisher | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [isSessionReady, setIsSessionReady] = useState<boolean>(false);

  /** 2) 컴포넌트 마운트/언마운트 추적 */
  useEffect(() => {
    mountedRef.current = true;
    cleanupRef.current = false;
    
    return () => {
      mountedRef.current = false;
      cleanupRef.current = true;
    };
  }, []);

  /** 3) 윈도우 언로드 시 정리 */
  useEffect(() => {
    const handleUnload = () => {
      if (mountedRef.current && !cleanupRef.current) {
        leaveSession();
      }
    };
    
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      leaveSession(); // 컴포넌트 언마운트 시 세션 정리
      cleanupRef.current = true; // 정리 중 표시
    };
  }, []);

  /** 4) 세션 퇴장 */
  const leaveSession = useCallback(() => {
    if (!mountedRef.current || cleanupRef.current) return;
    
    console.log('=== 세션 퇴장 시작 ===');
    cleanupRef.current = true;
    
    try {
      if (publisher) {
        console.log('퍼블리셔 정리 중...');
        // @ts-ignore
        publisher.stream?.getMediaStream()?.getTracks()?.forEach((t) => t.stop());
      }
      if (session) {
        console.log('세션 연결 해제 중...');
        session.disconnect();
      }
    } catch (error) {
      console.error('세션 퇴장 중 오류:', error);
    } finally {
      if (mountedRef.current) {
        console.log('상태 초기화 중...');
        setSession(null);
        setPublisher(null);
        setSubscribers([]);
        setIsSessionReady(false);
        currentSessionIdRef.current = undefined; // 세션 ID 초기화
        joiningRef.current = false;
      }
      cleanupRef.current = false;
      console.log('=== 세션 퇴장 완료 ===');
    }
  }, [session, publisher]);

  /** 5) 토큰 발급 */
  const getToken = useCallback(async (sessionId: string) => {
    const createdSessionId = await createSession(sessionId);
    return await createToken(createdSessionId);
  }, []);

  /** 6) 세션 참여 - 단일 함수로 통합 */
  const joinSession = useCallback(async (sessionId: string) => {
    if (!mountedRef.current || cleanupRef.current) {
      console.log('컴포넌트가 언마운트되었거나 정리 중입니다.');
      return;
    }
    
    const targetSessionId = sessionId;
    
    // 이미 같은 세션에 연결되어 있으면 리턴
    if (session && currentSessionIdRef.current === targetSessionId) {
      console.log('이미 같은 세션에 연결되어 있습니다:', targetSessionId);
      return;
    }
    
    if (joiningRef.current) {
      console.log('이미 세션 참여 중입니다.');
      return;
    }
    
    joiningRef.current = true;
    console.log('=== 세션 참여 시작 ===');

    try {
      // 기존 세션 정리
      if (session) {
        console.log('기존 세션 종료:', currentSessionIdRef.current);
        leaveSession();
        await new Promise(resolve => setTimeout(resolve, 3000)); // 대기 시간 증가
      }

      if (!mountedRef.current || cleanupRef.current) {
        console.log('정리 후 컴포넌트가 언마운트되었습니다.');
        return;
      }

      if (!ovRef.current) ovRef.current = new OpenVidu();

      const newSession = ovRef.current.initSession();

      // OpenVidu 버전 불일치 경고 무시
      newSession.on('exception', (exception) => {
        // 버전 불일치 경고는 무시
        if (exception.message && exception.message.includes('incompatible')) {
          console.warn('OpenVidu 버전 불일치 경고 무시:', exception.message);
          return;
        }
        console.warn('OpenVidu exception:', exception);
      });

      newSession.on('streamCreated', (e) => {
        if (mountedRef.current && !cleanupRef.current) {
          const subscriber = newSession.subscribe(e.stream, undefined);
          setSubscribers((prev) => [...prev, subscriber]);
        }
      });

      newSession.on('streamDestroyed', (e) => {
        if (mountedRef.current && !cleanupRef.current) {
          setSubscribers((prev) =>
            prev.filter((sub) => sub.stream.streamId !== e.stream.streamId),
          );
        }
      });

      try {
        console.log('세션 ID:', targetSessionId);
        console.log('사용자 이름:', myUserName);
        
        console.log('토큰 발급 시작...');
        const token = await getToken(targetSessionId);
        console.log('토큰 발급 완료');
        
        if (!mountedRef.current || cleanupRef.current) {
          console.log('토큰 발급 후 컴포넌트가 언마운트되었습니다.');
          return;
        }
        
        console.log('세션 연결 시작...');
        await newSession.connect(token, { clientData: myUserName });
        console.log('세션 연결 완료');
        
        // 세션 연결 완료 시점에 콜백 호출
        if (onSessionConnectedRef.current) {
          console.log('세션 연결 완료 콜백 호출:', targetSessionId);
          onSessionConnectedRef.current(targetSessionId);
        }

        if (!mountedRef.current || cleanupRef.current) {
          console.log('연결 후 컴포넌트가 언마운트되었습니다.');
          return;
        }

        console.log('퍼블리셔 초기화 시작...');
        const newPublisher = await ovRef.current.initPublisherAsync(undefined, {
          audioSource: undefined,
          videoSource: undefined,
          publishAudio: true,
          publishVideo: true,
          resolution: '640x480',
          frameRate: 30,
          insertMode: 'APPEND',
          mirror: false,
        });
        console.log('퍼블리셔 초기화 완료');
        console.log('퍼블리셔 정보:', {
          hasVideo: newPublisher.stream?.hasVideo,
          hasAudio: newPublisher.stream?.hasAudio,
          streamId: newPublisher.stream?.streamId,
          videoDimensions: newPublisher.stream?.videoDimensions
        });

        if (!mountedRef.current || cleanupRef.current) {
          console.log('퍼블리셔 초기화 후 컴포넌트가 언마운트되었습니다.');
          return;
        }

        console.log('퍼블리셔 발행 시작...');
        await newSession.publish(newPublisher);
        console.log('퍼블리셔 발행 완료');
        console.log('발행 후 퍼블리셔 상태:', {
          hasVideo: newPublisher.stream?.hasVideo,
          hasAudio: newPublisher.stream?.hasAudio,
          streamId: newPublisher.stream?.streamId
        });

        if (!mountedRef.current || cleanupRef.current) {
          console.log('발행 후 컴포넌트가 언마운트되었습니다.');
          return;
        }

        console.log('상태 업데이트...');
        setSession(newSession);
        setPublisher(newPublisher);
        currentSessionIdRef.current = targetSessionId; // 현재 세션 ID 저장
        setIsSessionReady(true);
        console.log('=== 세션 참여 완료 ===');

      } catch (err) {
        console.error('=== OpenVidu 세션 연결 실패 ===');
        console.error('에러 객체:', err);
        if (err instanceof Error) {
          console.error('에러 메시지:', err.message);
          console.error('에러 스택:', err.stack);
        }
        throw err;
      }
    } finally {
      joiningRef.current = false;
    }
  }, [mySessionId, myUserName, getToken]); // session, leaveSession 제거하여 무한 루프 방지

  /** 7) 질문 ID로 세션 참여 - joinSession의 별칭 */
  const joinSessionWithQuestion = useCallback(async (questionUuid: string) => {
    return joinSession(questionUuid);
  }, [joinSession]);

  // 콜백 설정 함수
  const setOnSessionConnected = useCallback((callback: ((sessionId: string) => void) | null) => {
    onSessionConnectedRef.current = callback;
  }, []);

  return { session, publisher, subscribers, joinSession, joinSessionWithQuestion, leaveSession, isSessionReady, setOnSessionConnected };
}
