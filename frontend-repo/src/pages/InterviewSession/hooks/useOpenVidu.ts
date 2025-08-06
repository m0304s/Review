import { useState, useRef, useEffect, useCallback } from 'react';
import { OpenVidu, Session, Publisher, Subscriber } from 'openvidu-browser';

export function useOpenVidu(myUserName: string) {
  const ovRef = useRef<OpenVidu | null>(null);
  const sessionRef = useRef<Session | null>(null);

  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  const leaveSession = useCallback(() => {
    const session = sessionRef.current;
    if (session) {
      session.disconnect();
    }
    sessionRef.current = null;
    setPublisher(null);
    setSubscribers([]);
  }, []);

  useEffect(() => {
    const handleUnload = () => leaveSession();
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [leaveSession]);

  const joinSession = useCallback(async (sessionId: string, token: string) => {
    if (sessionRef.current) {
      console.warn('이미 세션에 참여했습니다.');
      return;
    }
    if (!ovRef.current) {
      ovRef.current = new OpenVidu();
    }

    const newSession = ovRef.current.initSession();
    sessionRef.current = newSession;

    newSession.on('streamCreated', (e) => {
      const subscriber = newSession.subscribe(e.stream, undefined);
      setSubscribers((prev) => [...prev, subscriber]);
    });

    newSession.on('streamDestroyed', (e) => {
      setSubscribers((prev) =>
        prev.filter((sub) => sub.stream.streamId !== e.stream.streamId),
      );
    });

    newSession.on('exception', (exception) => {
      console.warn('OpenVidu exception:', exception);
    });

    try {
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
      setPublisher(newPublisher);
    } catch (err) {
      console.error('세션 연결 또는 퍼블리싱 실패:', err);
      sessionRef.current = null;
      // 에러를 다시 던져서 호출한 쪽에서 처리할 수 있도록 함
      throw err;
    }
  }, [myUserName, leaveSession]);

  return { publisher, subscribers, joinSession, leaveSession };
}
