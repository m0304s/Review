import { useState, useRef, useEffect } from 'react';
import { OpenVidu, Session, Publisher, Subscriber } from 'openvidu-browser';
import { createSession, createToken } from '@/api/openvidu';

export function useOpenVidu(mySessionId: string, myUserName: string) {
  const OV = useRef(new OpenVidu());
  const [session, setSession] = useState<Session | null>(null);
  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  // 브라우저 종료 시 자동 해제
  useEffect(() => {
    const handleUnload = () => leaveSession();
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      leaveSession();
    };
  }, [session]);

  const joinSession = async () => {
    const newSession = OV.current.initSession();

    // 다른 참가자 스트림 생성 시
    newSession.on('streamCreated', (event) => {
      const subscriber = newSession.subscribe(event.stream, undefined);
      setSubscribers(prev => [...prev, subscriber]);
    });

    // 참가자 스트림 해제 시
    newSession.on('streamDestroyed', (event) => {
      setSubscribers(prev =>
        prev.filter(sub => sub.stream.streamId !== event.stream.streamId)
      );
    });

    try {
      const token = await getToken(mySessionId);
      await newSession.connect(token, { clientData: myUserName });

      const newPublisher = await OV.current.initPublisherAsync(undefined, {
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
      setSession(newSession);
      setPublisher(newPublisher);
    } catch (err) {
      console.error('세션 연결 실패:', err);
      throw err;
    }
  };

  const leaveSession = () => {
    if (session) {
      session.disconnect();
    }
    setSession(null);
    setPublisher(null);
    setSubscribers([]);
  };

  const getToken = async (sessionId: string) => {
    const createdSessionId = await createSession(sessionId);
    return await createToken(createdSessionId);
  };

  return {
    session,
    publisher,
    subscribers,
    joinSession,
    leaveSession,
  };
}
