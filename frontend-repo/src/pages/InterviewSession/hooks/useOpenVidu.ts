import { useState, useRef, useEffect } from 'react';
import { OpenVidu, Session, Publisher, Subscriber } from 'openvidu-browser';
import { createSession, createToken } from '@/pages/InterviewSession/api/interview';

export function useOpenVidu(mySessionId: string, myUserName: string) {
  /** 1) 단 한 번만 만들도록 ref를 null로 시작 */
  const ovRef = useRef<OpenVidu | null>(null);

  const [session,     setSession]     = useState<Session   | null>(null);
  const [publisher,   setPublisher]   = useState<Publisher | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  /** 2) 윈도우 언로드 시 정리(1회만 등록) */
  useEffect(() => {
    console.log("[useOpenVidu] session:", session);
    console.log("[useOpenVidu] publisher:", publisher);
    console.log("[useOpenVidu] subscribers:", subscribers);
    const handleUnload = () => leaveSession();
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [session, publisher, subscribers]);

  /** 3) 세션 참여 */
  const joinSession = async () => {
    if (session) return;                 // 이미 연결돼 있으면 중복 방지
    if (!ovRef.current) ovRef.current = new OpenVidu();

    const newSession = ovRef.current.initSession();

    newSession.on('streamCreated', (e) => {
      const subscriber = newSession.subscribe(e.stream, undefined);
      setSubscribers((prev) => [...prev, subscriber]);
    });

    newSession.on('streamDestroyed', (e) => {
      setSubscribers((prev) =>
        prev.filter((sub) => sub.stream.streamId !== e.stream.streamId),
      );
    });

    try {
      const token = await getToken(mySessionId);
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

      setSession(newSession);
      setPublisher(newPublisher);
    } catch (err) {
      console.error('세션 연결 실패:', err);
      throw err;
    }
  };

  /** 4) 세션 퇴장 */
  const leaveSession = () => {
    if (session) session.disconnect();
    setSession(null);
    setPublisher(null);
    setSubscribers([]);
    // 필요 시 ovRef.current = null;  // 완전 초기화
  };

  /** 5) 토큰 발급 */
  const getToken = async (sessionId: string) => {
    const createdSessionId = await createSession(sessionId);
    return await createToken(createdSessionId);
  };

  return { session, publisher, subscribers, joinSession, leaveSession };
}
