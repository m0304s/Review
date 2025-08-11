// WebSocket 전역 관리 스토어
import { create } from 'zustand';
import { Client } from '@stomp/stompjs';
import { connectWebSocket } from '@/pages/InterviewSession/hooks/useWebSocket';

interface WebSocketState {
  client: Client | null;
  isConnected: boolean;
  callbacks: ((answerAttemptId: string) => void)[];
  
  // Actions
  connect: (callback?: (answerAttemptId: string) => void) => void;
  disconnect: () => void;
  addCallback: (callback: (answerAttemptId: string) => void) => void;
  removeCallback: (callback: (answerAttemptId: string) => void) => void;
}

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  client: null,
  isConnected: false,
  callbacks: [],

  connect: (callback) => {
    const state = get();
    
    console.log('🔌 전역 WebSocket 연결 시도 - 현재 상태:');
    console.log('  - client:', !!state.client);
    console.log('  - isConnected:', state.isConnected);
    console.log('  - callbacks.length:', state.callbacks.length);
    
    // 이미 연결되어 있으면 콜백만 추가
    if (state.client && state.isConnected) {
      console.log('✅ WebSocket 이미 연결됨 - 콜백만 추가');
      if (callback) {
        set({ callbacks: [...state.callbacks, callback] });
      }
      return;
    }

    console.log('🔌 전역 WebSocket 새로운 연결 시작...');
    
    // 모든 콜백을 처리하는 통합 핸들러
    const handleAnalysisResult = (answerAttemptId: string) => {
      const currentState = get();
      currentState.callbacks.forEach(cb => cb(answerAttemptId));
    };

    const client = connectWebSocket(handleAnalysisResult);
    
    // 연결 성공 시 상태 업데이트
    const originalOnConnect = client.onConnect;
    client.onConnect = (frame) => {
      console.log('✅ 전역 WebSocket 연결 성공');
      set({ isConnected: true });
      if (originalOnConnect) originalOnConnect(frame);
    };

    // 연결 해제 시 상태 업데이트
    const originalOnDisconnect = client.onDisconnect;
    client.onDisconnect = (frame) => {
      console.log('🔌 전역 WebSocket 연결 해제');
      set({ isConnected: false, client: null });
      if (originalOnDisconnect) originalOnDisconnect(frame);
    };

    set({ 
      client,
      callbacks: callback ? [callback] : []
    });
  },

  disconnect: () => {
    const { client } = get();
    if (client) {
      console.log('🔌 전역 WebSocket 강제 해제');
      client.deactivate?.();
      set({ client: null, isConnected: false, callbacks: [] });
    }
  },

  addCallback: (callback) => {
    const { callbacks } = get();
    set({ callbacks: [...callbacks, callback] });
  },

  removeCallback: (callback) => {
    const { callbacks } = get();
    set({ callbacks: callbacks.filter(cb => cb !== callback) });
  }
}));