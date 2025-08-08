import { useState, useRef, useEffect, useCallback } from 'react';
import { OpenVidu, Session, Publisher, Subscriber } from 'openvidu-browser';
import { createSession, createToken } from '@/pages/InterviewSession/api/interview';

export function useOpenVidu(myUserName: string) {
  const ovRef = useRef<OpenVidu | null>(null);
  const sessionRef = useRef<Session | null>(null); // session 객체를 저장할 ref
  const joiningRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);

  const [session, setSession] = useState<Session | null>(null);
  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // 컴포넌트 언마운트 시 확실하게 세션 종료
      if (sessionRef.current) {
        sessionRef.current.disconnect();
      }
    };
  }, []);

  const leaveSession = useCallback(() => {
    return new Promise<void>((resolve) => {
      const sessionToDisconnect = sessionRef.current;
      if (sessionToDisconnect) {
        console.log('Calling session.disconnect()');
        sessionToDisconnect.disconnect();
      }
      // 상태를 즉시 정리
      sessionRef.current = null;
      if (mountedRef.current) {
        setSession(null);
        setPublisher(null);
        setSubscribers([]);
      }
      console.log('Session state cleaned up.');
      resolve();
    });
  }, []); // 의존성 없음 -> 안정적인 함수

  const getToken = useCallback(async (sessionId: string) => {
    const createdSessionId = await createSession(sessionId);
    return await createToken(createdSessionId);
  }, []);

  const joinSession = useCallback((sessionId: string) => {
    if (joiningRef.current) {
      return Promise.reject(new Error("Already joining a session"));
    }
    joiningRef.current = true;
    console.log(`=== 세션 참여 시작: ${sessionId} ===`);

    return new Promise<void>(async (resolve, reject) => {
      try {
        // 이전 세션이 남아있으면 확실히 정리
        await leaveSession();

        if (!ovRef.current) ovRef.current = new OpenVidu();
        const newSession = ovRef.current.initSession();
        sessionRef.current = newSession; // ref에 새 세션 저장

        newSession.on('streamCreated', (e) => {
          const subscriber = newSession.subscribe(e.stream, undefined);
          if (mountedRef.current) {
            setSubscribers((prev) => [...prev, subscriber]);
          }
        });

        newSession.on('streamDestroyed', (e) => {
          if (mountedRef.current) {
            setSubscribers((prev) =>
              prev.filter((sub) => sub.stream.streamId !== e.stream.streamId)
            );
          }
        });
        
        newSession.on('exception', (e) => console.warn('OpenVidu exception:', e));

        const token = await getToken(sessionId);
        await newSession.connect(token, { clientData: myUserName });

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

        await newSession.publish(newPublisher);

        if (mountedRef.current) {
          setSession(newSession);
          setPublisher(newPublisher);
          console.log(`=== 세션 참여 완료: ${sessionId} ===`);
          resolve();
        } else {
          newSession.disconnect();
          reject(new Error('Component unmounted during session join'));
        }

      } catch (error) {
        console.error('=== OpenVidu 세션 연결 실패 ===', error);
        reject(error);
      } finally {
        joiningRef.current = false;
      }
    });
  }, [myUserName, getToken, leaveSession]); // session 의존성 제거
  
  useEffect(() => {
    const handleUnload = () => {
      if (sessionRef.current) {
        sessionRef.current.disconnect();
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);
  
  return { session, publisher, subscribers, joinSession, leaveSession };
}
