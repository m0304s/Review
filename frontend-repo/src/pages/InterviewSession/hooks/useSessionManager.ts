import { useCallback, useEffect, useState } from 'react';

export interface UseSessionManagerOptions {
  sessionId: string;
  userName: string;
  onSessionReady?: (sessionId: string) => void;
  onSessionError?: (error: any) => void;
}

export const useSessionManager = ({
  sessionId,
  userName,
  onSessionReady,
  onSessionError
}: UseSessionManagerOptions) => {
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [publisher, setPublisher] = useState<any>(null);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [hasVideo, setHasVideo] = useState(false);

  // Mock OpenVidu 세션 관리 (실제로는 OpenVidu SDK 사용)
  const joinSession = useCallback(async () => {
    try {
      console.log('🔗 [SessionManager] 세션 조인 시작:', sessionId, userName);
      
      // 세션 시뮬레이션
      const mockSession = { sessionId };
      const mockPublisher = { userName, hasVideo: true };
      
      setSession(mockSession);
      setPublisher(mockPublisher);
      setCurrentSessionId(sessionId);
      setIsSessionReady(true);
      setHasVideo(true);

      onSessionReady?.(sessionId);
      console.log('✅ [SessionManager] 세션 조인 완료');
    } catch (error) {
      console.error('❌ [SessionManager] 세션 조인 실패:', error);
      onSessionError?.(error);
    }
  }, [sessionId, userName, onSessionReady, onSessionError]);

  const leaveSession = useCallback(async () => {
    try {
      console.log('🔌 [SessionManager] 세션 나가기 시작');
      
      setSession(null);
      setPublisher(null);
      setSubscribers([]);
      setCurrentSessionId(null);
      setIsSessionReady(false);
      setHasVideo(false);

      console.log('✅ [SessionManager] 세션 나가기 완료');
    } catch (error) {
      console.error('❌ [SessionManager] 세션 나가기 실패:', error);
    }
  }, []);

  // 세션 변경
  const changeSession = useCallback(async (newSessionId: string) => {
    console.log('🔄 [SessionManager] 세션 변경:', currentSessionId, '->', newSessionId);
    await leaveSession();
    // sessionId가 변경되면 새로운 세션에 자동 조인될 것임
  }, [currentSessionId, leaveSession]);

  // 세션 종료
  const endSession = useCallback(async () => {
    console.log('🛑 [SessionManager] 세션 종료');
    await leaveSession();
  }, [leaveSession]);

  // 세션 재시작
  const restartSession = useCallback(async () => {
    console.log('🔄 [SessionManager] 세션 재시작');
    await leaveSession();
    setTimeout(() => joinSession(), 100);
  }, [leaveSession, joinSession]);

  // sessionId 변경 시 자동 재연결
  useEffect(() => {
    if (sessionId && sessionId !== currentSessionId) {
      joinSession();
    }
  }, [sessionId, currentSessionId, joinSession]);

  // 컴포넌트 언마운트 시 세션 정리
  useEffect(() => {
    return () => {
      if (session) {
        console.log('🔌 컴포넌트 언마운트 - 세션 정리');
        leaveSession();
      }
    };
  }, [session, leaveSession]);

  // 초기 세션 설정
  useEffect(() => {
    if (sessionId && !session) {
      joinSession();
    }
  }, [sessionId, session, joinSession]);

  const subscriberCount = subscribers.length;

  return {
    // OpenVidu 호환 API
    session,
    publisher,
    subscribers,
    joinSession,
    leaveSession,
    
    // 확장된 세션 관리 API
    currentSessionId,
    isSessionReady,
    changeSession,
    endSession,
    restartSession,
    hasVideo,
    subscriberCount,
  };
};