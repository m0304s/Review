import { useEffect, useRef, useCallback, useState } from 'react';
import SockJS from 'sockjs-client';
import { Client, type IMessage } from '@stomp/stompjs';
import { useAuthStore } from '@/shared/store/authStore';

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
    console.error('JWT parsing failed:', error);
    return null;
  }
}

interface UseInterviewSocketParams {
  onAnalysisResult: (answerAttemptId: string) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export function useInterviewSocket({ onAnalysisResult, onConnect, onDisconnect }: UseInterviewSocketParams) {
  const stompClientRef = useRef<Client | null>(null);
  const { accessToken } = useAuthStore.getState();
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (stompClientRef.current?.active) {
      return;
    }

    const userUuid = accessToken ? parseJwt(accessToken)?.userUuid : null;

    const client = new Client({
      webSocketFactory: () => new SockJS('https://i13e206.p.ssafy.io:8445/ws-stomp'),
      connectHeaders: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        setIsConnected(true);
        if (userUuid) {
          client.subscribe(`/topic/users/${userUuid}/analysis-results`, (message: IMessage) => {
            const result = JSON.parse(message.body);
            const attemptId = result.answerAttemptId || result.recordingId;
            if (attemptId) {
              onAnalysisResult(attemptId);
            }
          });
        }
        onConnect?.();
      },
      onDisconnect: () => {
        setIsConnected(false);
        onDisconnect?.();
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame.headers['message']);
      },
    });

    client.activate();
    stompClientRef.current = client;
  }, [accessToken, onAnalysisResult, onConnect, onDisconnect]);

  const disconnect = useCallback(() => {
    stompClientRef.current?.deactivate();
    setIsConnected(false);
  }, []);

  const publish = useCallback((destination: string, body: object) => {
    if (stompClientRef.current?.active) {
      stompClientRef.current?.publish({
        destination,
        body: JSON.stringify(body),
      });
    } else {
      console.error("Cannot publish: STOMP client is not connected.");
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return { isConnected, connect, disconnect, publish };
}