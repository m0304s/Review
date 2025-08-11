// WebSocket 전역 관리 스토어
import { create } from 'zustand';
import { connectWebSocket } from '@/pages/InterviewSession/hooks/useWebSocket';

// STOMP Client 타입 정의 (모듈이 없을 경우 대비)
interface Client {
  onConnect?: (frame: any) => void;
  onDisconnect?: (frame: any) => void;
  deactivate?: () => void;
}

interface WebSocketState {
  client: Client | null;
  isConnected: boolean;
  callbacks: ((answerAttemptId: string) => void)[];
  
  // 면접 진행 상태 추가
  interviewInProgress: boolean;
  totalQuestions: number;
  completedQuestions: number;
  
  // Actions
  connect: (callback?: (answerAttemptId: string) => void) => void;
  disconnect: () => void;
  addCallback: (callback: (answerAttemptId: string) => void) => void;
  removeCallback: (callback: (answerAttemptId: string) => void) => void;
  
  // 면접 상태 관리 메서드 추가
  startInterview: (totalQuestions: number) => void;
  completeQuestion: () => void;
  endInterview: () => void;
}

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  client: null,
  isConnected: false,
  callbacks: [],
  
  // 면접 상태 초기값
  interviewInProgress: false,
  totalQuestions: 0,
  completedQuestions: 0,

  connect: (callback) => {
    const state = get();
    
    console.log('🔌 전역 WebSocket 연결 시도 - 현재 상태:');
    console.log('  - client:', !!state.client);
    console.log('  - isConnected:', state.isConnected);
    console.log('  - callbacks.length:', state.callbacks.length);
    console.log('  - 새로 전달된 콜백:', !!callback);
    
    // 이미 연결되어 있으면 콜백만 추가
    if (state.client && state.isConnected) {
      console.log('✅ WebSocket 이미 연결됨 - 콜백만 추가');
      if (callback) {
        console.log('🔌 기존 콜백 배열에 새 콜백 추가');
        const newCallbacks = [...state.callbacks, callback];
        console.log('🔌 업데이트된 콜백 수:', newCallbacks.length);
        set({ callbacks: newCallbacks });
      }
      return;
    }

    console.log('🔌 전역 WebSocket 새로운 연결 시작...');
    
    // 모든 콜백을 처리하는 통합 핸들러
    const handleWebSocketMessage = (answerAttemptId: string) => {
      console.log('🔌 [WebSocketStore] 메시지 수신, 콜백 실행 시작:', answerAttemptId);
      const currentState = get();
      console.log('🔌 [WebSocketStore] 현재 등록된 콜백 수:', currentState.callbacks.length);
      console.log('🔌 [WebSocketStore] 콜백 함수들:', currentState.callbacks.map((cb, i) => `${i}: ${cb.name || 'anonymous'}`));
      
      if (currentState.callbacks.length === 0) {
        console.warn('⚠️ [WebSocketStore] 등록된 콜백이 없습니다!');
        return;
      }
      
      currentState.callbacks.forEach((cb, index) => {
        try {
          console.log(`🔌 [WebSocketStore] 콜백 ${index + 1} 실행 시작`);
          cb(answerAttemptId);
          console.log(`🔌 [WebSocketStore] 콜백 ${index + 1} 실행 완료`);
        } catch (error) {
          console.error(`❌ [WebSocketStore] 콜백 ${index + 1} 실행 중 에러:`, error);
        }
      });
    };

    const client = connectWebSocket(handleWebSocketMessage);
    
    // 연결 성공 시 상태 업데이트
    const originalOnConnect = client.onConnect;
    client.onConnect = (frame: any) => {
      console.log('✅ 전역 WebSocket 연결 성공');
      set({ isConnected: true });
      if (originalOnConnect) originalOnConnect(frame);
    };

    // 연결 해제 시 상태 업데이트
    const originalOnDisconnect = client.onDisconnect;
    client.onDisconnect = (frame: any) => {
      console.log('🔌 전역 WebSocket 연결 해제');
      set({ isConnected: false, client: null });
      if (originalOnDisconnect) originalOnDisconnect(frame);
    };

    // 기존 콜백들과 새 콜백을 합쳐서 유지
    const finalCallbacks = callback ? [...state.callbacks, callback] : state.callbacks;
    console.log('🔌 새 연결에서 설정할 콜백 수:', finalCallbacks.length);
    
    set({ 
      client,
      callbacks: finalCallbacks
    });
  },

  disconnect: () => {
    const state = get();
    // 면접이 진행 중이면 연결 유지
    if (state.interviewInProgress) {
      console.log('🔌 면접 진행 중이므로 WebSocket 연결 유지');
      return;
    }
    
    if (state.client) {
      console.log('🔌 전역 WebSocket 강제 해제');
      state.client.deactivate?.();
      set({ 
        client: null, 
        isConnected: false, 
        callbacks: [],
        interviewInProgress: false,
        totalQuestions: 0,
        completedQuestions: 0 
      });
    }
  },

  addCallback: (callback) => {
    const { callbacks } = get();
    set({ callbacks: [...callbacks, callback] });
  },

  removeCallback: (callback) => {
    const { callbacks } = get();
    console.log('🔌 [WebSocketStore] 콜백 제거 요청');
    console.log('  - 제거 전 콜백 수:', callbacks.length);
    const newCallbacks = callbacks.filter(cb => cb !== callback);
    console.log('  - 제거 후 콜백 수:', newCallbacks.length);
    set({ callbacks: newCallbacks });
  },

  // 면접 상태 관리 메서드 구현
  startInterview: (totalQuestions) => {
    console.log(`🚀 면접 시작 - 총 질문 수: ${totalQuestions}`);
    set({ 
      interviewInProgress: true, 
      totalQuestions, 
      completedQuestions: 0 
    });
  },

  completeQuestion: () => {
    const state = get();
    const newCompletedQuestions = state.completedQuestions + 1;
    console.log(`✅ 질문 완료 - 완료된 질문: ${newCompletedQuestions}/${state.totalQuestions}`);
    
    set({ completedQuestions: newCompletedQuestions });
    
    // 모든 질문이 완료되면 면접 종료
    if (newCompletedQuestions >= state.totalQuestions) {
      console.log('🎉 모든 질문 완료 - 면접 종료');
      set({ interviewInProgress: false });
    }
  },

  endInterview: () => {
    console.log('🏁 면접 강제 종료');
    const { client } = get();
    if (client) {
      client.deactivate?.();
    }
    set({ 
      client: null,
      isConnected: false,
      callbacks: [],
      interviewInProgress: false,
      totalQuestions: 0,
      completedQuestions: 0 
    });
  }
}));