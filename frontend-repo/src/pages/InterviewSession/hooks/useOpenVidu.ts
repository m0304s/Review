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
    const handleUnload = () => leaveSession();
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  /** 3) 세션 참여 */
  const joinSession = async () => {
    if (session) return;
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

    newSession.on('exception', (exception) => {
      console.warn('OpenVidu exception:', exception);
    });

    try {
      const token = await getToken(mySessionId);
      // 1. 세션에 연결. 이 Promise가 완료된 후에 다음 작업을 수행합니다.
      await newSession.connect(token, { clientData: myUserName });

      // 2. 세션이 성공적으로 연결된 후, Publisher를 초기화합니다.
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

      // 3. Publisher를 세션에 발행합니다.
      await newSession.publish(newPublisher);

      // 4. 모든 작업이 성공적으로 완료된 후 상태를 한 번에 업데이트합니다.
      setSession(newSession);
      setPublisher(newPublisher);

    } catch (err) {
      console.error('세션 연결 또는 퍼블리싱 실패:', err);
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

  /** 6) 질문 ID로 세션 참여 */
  const joinSessionWithQuestion = async (questionUuid: string) => {
    console.log('=== OpenVidu 세션 참여 시작 ===');
    console.log('질문 ID:', questionUuid);
    
    if (session) {
      console.log('기존 세션 종료');
      leaveSession();
    }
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

    newSession.on('exception', (exception) => {
      console.warn('OpenVidu exception:', exception);
    });

    try {
      console.log('토큰 발급 시작...');
      const token = await getToken(questionUuid);
      console.log('토큰 발급 완료:', token);
      console.log('토큰 길이:', token.length);
      
      console.log('세션 연결 시작...');
      console.log('연결할 사용자 이름:', myUserName);
      console.log('연결할 세션 ID:', questionUuid);
      
      await newSession.connect(token, { clientData: myUserName });
      console.log('세션 연결 완료');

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

      console.log('퍼블리셔 발행 시작...');
      await newSession.publish(newPublisher);
      console.log('퍼블리셔 발행 완료');

      console.log('상태 업데이트...');
      setSession(newSession);
      setPublisher(newPublisher);
      console.log('=== OpenVidu 세션 참여 완료 ===');

    } catch (err) {
      console.error('=== OpenVidu 세션 연결 실패 ===');
      console.error('에러 객체:', err);
      if (err instanceof Error) {
        console.error('에러 메시지:', err.message);
        console.error('에러 스택:', err.stack);
      }
      throw err;
    }
  };

  return { session, publisher, subscribers, joinSession, joinSessionWithQuestion, leaveSession };
}
