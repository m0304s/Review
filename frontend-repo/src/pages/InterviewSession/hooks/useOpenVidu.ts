import { useState, useRef, useEffect } from 'react';
import { OpenVidu, Session, Publisher, Subscriber } from 'openvidu-browser';
import { createSession, createToken } from '@/pages/InterviewSession/api/interview';

/** 토큰에 /openvidu 경로만 주입. 쿼리는 그대로 유지 */
function fixOpenViduToken(raw: string) {
  try {
    if (raw.includes('/openvidu')) return raw;
    return raw.replace(/^(wss:\/\/[^?]+)\?/, '$1/openvidu?');
  } catch {
    return raw;
  }
}

export function useOpenVidu(mySessionId: string, myUserName: string) {
  // ✅ 모든 훅은 커스텀 훅 본문 내부에서만 호출
  const ovRef = useRef<OpenVidu | null>(null);
  const joiningRef = useRef<boolean>(false);                 // ⬅ 여기로 이동
  const [session, setSession] = useState<Session | null>(null);
  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  const leaveSession = () => {
    try {
      if (publisher) {
        // @ts-ignore
        publisher.stream?.getMediaStream()?.getTracks()?.forEach((t) => t.stop());
      }
      session?.disconnect();
    } finally {
      setSession(null);
      setPublisher(null);
      setSubscribers([]);
      joiningRef.current = false; // 안전 초기화
    }
  };

  useEffect(() => {
    const handleUnload = () => leaveSession();
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  const getToken = async (sessionId: string) => {
    const createdSessionId = await createSession(sessionId); // 409 → 재사용
    const raw = await createToken(createdSessionId);
    const fixed = fixOpenViduToken(raw);
    if (fixed !== raw) {
      console.warn('[OV] token path fixed:', fixed.slice(0, 140));
    } else {
      console.log('[OV] token (prefix):', raw.slice(0, 140));
    }
    return fixed;
  };

  const joinSession = async () => {
    if (session) return;
    if (joiningRef.current) return;   // StrictMode/중복 호출 가드
    joiningRef.current = true;

    try {
      if (!ovRef.current) ovRef.current = new OpenVidu();
      const newSession = ovRef.current.initSession();

      newSession.on('streamCreated', (e) => {
        const subscriber = newSession.subscribe(e.stream, undefined);
        setSubscribers((prev) => [...prev, subscriber]);
      });
      newSession.on('streamDestroyed', (e) => {
        setSubscribers((prev) => prev.filter((s) => s.stream.streamId !== e.stream.streamId));
      });
      newSession.on('reconnecting', () => console.warn('[OV] reconnecting...'));
      newSession.on('reconnected', () => console.info('[OV] reconnected'));
      newSession.on('sessionDisconnected', (e) => console.warn('[OV] disconnected:', e.reason));

      // 1) 퍼블리셔 선생성(로컬 프리뷰)
      const localPublisher = await ovRef.current.initPublisherAsync(undefined, {
        audioSource: undefined,
        videoSource: undefined,
        publishAudio: true,
        publishVideo: true,
        resolution: '640x480',
        frameRate: 30,
        insertMode: 'APPEND',
        mirror: false,
      });
      setPublisher(localPublisher);

      // 2) 토큰 획득(경로 보정 포함) 후 연결
      const token = await getToken(mySessionId);
      await newSession.connect(token, { clientData: myUserName });

      // 3) 연결 성립 후 publish
      await newSession.publish(localPublisher);

      setSession(newSession);
    } catch (err) {
      console.error('세션 연결 실패:', err);
      throw err;
    } finally {
      joiningRef.current = false;
    }
  };

  return { session, publisher, subscribers, joinSession, leaveSession };
}
