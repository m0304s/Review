// src/store/resultStore.ts
import { create } from 'zustand';
import { mockResultsData } from '@/data/mockResultsData'; // 통합된 목업 데이터 임포트
import * as ResultsAPI from '@/api/results';
import type {
  InterviewResultSummary,
  InterviewResultResponse,
} from '@/types/result';

// .env 파일 확인 로직은 유지
const IS_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

// 목업 데이터를 미리 한 번만 변환하여 캐싱합니다.
const mockSummaryList: InterviewResultSummary[] = mockResultsData.map(r => ({
  interviewUuid: r.interviewUuid,
  interviewType: r.interviewType,
  enterpriseName: r.enterpriseName,
  position: r.position,
  createdAt: r.createdAt,
}));

// 헬퍼 함수 (변경 없음)
const applyFiltersLogic = (
  results: InterviewResultSummary[],
  filters: ResultState['filters']
): InterviewResultSummary[] => {
  let filtered = [...results];
  const { sortBy, searchQuery, category } = filters;

  if (category !== 'all') {
    filtered = filtered.filter(result => result.interviewType === category);
  }

  if (searchQuery) {
    filtered = filtered.filter(
      result =>
        result.enterpriseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.position.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }

  if (sortBy === 'date') {
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sortBy === 'type') {
    filtered.sort((a, b) => a.interviewType.localeCompare(b.interviewType));
  }

  return filtered;
};

interface ResultState {
  // 상태 (변경 없음)
  resultsSummary: InterviewResultSummary[];
  filteredResults: InterviewResultSummary[];
  currentResult: InterviewResultResponse | null;
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  filters: {
    sortBy: 'date' | 'type';
    searchQuery: string;
    category: string;
  };

  // 액션 (변경 없음)
  fetchResultsSummary: () => void;
  fetchResultDetail: (uuid: string, type: 'PT' | '직무' | '인성') => void;
  setCurrentPage: (page: number) => void;
  setSortBy: (sortBy: 'date' | 'type') => void;
  setSearchQuery: (searchQuery: string) => void;
  setCategory: (category: string) => void;
  clearCurrentResult: () => void;
}

export const useResultStore = create<ResultState>((set, get) => ({
  // 초기 상태 (변경 없음)
  resultsSummary: [],
  filteredResults: [],
  currentResult: null,
  isLoading: false,
  error: null,
  currentPage: 1,
  filters: {
    sortBy: 'date',
    searchQuery: '',
    category: 'all',
  },

  // --- 액션 구현 (데이터 소스 통합) ---
  fetchResultsSummary: () => {
    set({ isLoading: true, error: null });
    // 통합된 목업 데이터로부터 생성된 요약 리스트를 사용
    set(state => ({
      resultsSummary: mockSummaryList,
      filteredResults: applyFiltersLogic(mockSummaryList, state.filters),
      isLoading: false,
      currentPage: 1,
    }));
  },

  fetchResultDetail: async (uuid, type) => {
    set({ isLoading: true, error: null, currentResult: null });

    if (IS_MOCKING_ENABLED) {
      console.log(`✅ Mocking enabled: Finding mock result for type "${type}".`);
      const resultDetail = mockResultsData.find(
        r => r.interviewType === type
      );
      set({ currentResult: resultDetail || null, isLoading: false });
    } else {
      try {
        const result = await ResultsAPI.getResultDetailAPI(uuid, type);
        set({ currentResult: result, isLoading: false });
      } catch (err) {
        console.error('Failed to fetch result detail:', err);
        set({ error: '면접 상세 결과를 불러오는데 실패했습니다.', isLoading: false });
      }
    }
  },

  // --- 페이지 및 필터링 액션 (변경 없음) ---
  setCurrentPage: (page) => set({ currentPage: page }),

  setSortBy: (sortBy) => {
    set(state => {
      const newFilters = { ...state.filters, sortBy };
      const filteredResults = applyFiltersLogic(state.resultsSummary, newFilters);
      return { filters: newFilters, filteredResults, currentPage: 1 };
    });
  },

  setSearchQuery: (searchQuery) => {
    set(state => {
      const newFilters = { ...state.filters, searchQuery };
      const filteredResults = applyFiltersLogic(state.resultsSummary, newFilters);
      return { filters: newFilters, filteredResults, currentPage: 1 };
    });
  },

  setCategory: (category) => {
    set(state => {
      const newFilters = { ...state.filters, category };
      const filteredResults = applyFiltersLogic(state.resultsSummary, newFilters);
      return { filters: newFilters, filteredResults, currentPage: 1 };
    });
  },
  
  clearCurrentResult: () => set({ currentResult: null }),
}));

