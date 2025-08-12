import { create } from "zustand";

// [DEPRECATED] This store is no longer in use after the refactoring of the interview session.
// The WebSocket logic has been moved to the `useInterviewSocket` hook.
// This file should be removed after confirming it is not used elsewhere.

export const useWebSocketStore = create(() => ({
  client: null,
  isConnected: false,
  callbacks: [],
  interviewInProgress: false,
  totalQuestions: 0,
  completedQuestions: 0,
  connect: () => console.warn("useWebSocketStore.connect is deprecated."),
  disconnect: () => console.warn("useWebSocketStore.disconnect is deprecated."),
  addCallback: () => console.warn("useWebSocketStore.addCallback is deprecated."),
  removeCallback: () => console.warn("useWebSocketStore.removeCallback is deprecated."),
  startInterview: () => console.warn("useWebSocketStore.startInterview is deprecated."),
  completeQuestion: () => console.warn("useWebSocketStore.completeQuestion is deprecated."),
  endInterview: () => console.warn("useWebSocketStore.endInterview is deprecated."),
}));
