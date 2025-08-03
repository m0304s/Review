
// src/store/resultStore.ts
import { create } from 'zustand';
import type { InterviewResultResponse } from '@/shared/types/result';

interface ResultState {
  // 동적으로 생성된 면접 결과들을 저장하는 배열
  dynamicResults: InterviewResultResponse[];
  
  // 새로운 면접 결과를 배열에 추가하는 함수
  addResult: (newResult: InterviewResultResponse) => void;
  
  // ID를 이용해 특정 면접 결과를 찾는 함수
  findResultById: (id: string) => InterviewResultResponse | undefined;
  
  // (테스트용) 스토어를 초기 상태로 리셋하는 함수
  resetResults: () => void;
}

const initialState = {
  dynamicResults: [],
};

export const useResultStore = create<ResultState>((set, get) => ({
  ...initialState,
  
  addResult: (newResult) => {
    set((state) => ({
      dynamicResults: [...state.dynamicResults, newResult],
    }));
  },
  
  findResultById: (id) => {
    const { dynamicResults } = get();
    return dynamicResults.find((result) => result.interviewUuid === id);
  },
  
  resetResults: () => {
    set(initialState);
  },
}));

// --- 테스트 환경을 위한 리셋 유틸리티 ---
export const resetResultStore = () => {
  useResultStore.setState(initialState);
};
