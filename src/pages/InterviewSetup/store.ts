// src/store/interviewSetupStore.ts
import { create } from 'zustand';
import * as DocumentsAPI from '@/shared/api/documents';

// 면접 설정에 사용될 상태의 타입 정의
interface InterviewSetupState {
  currentStep: number;
  interviewType: string;
  company: string;
  job: string;
  application: File | null;
  portfolio: File | null;
  scriptFile: File | null; // 답변 스크립트 파일 추가
  questionCount: number;
}

// 상태를 변경하는 액션의 타입 정의
interface InterviewSetupActions {
  setInterviewType: (type: string) => void;
  setCompany: (company: string) => void;
  setJob: (job: string) => void;
  setApplication: (file: File | null) => void;
  setPortfolio: (file: File | null) => void;
  setScriptFile: (file: File | null) => void; // 답변 스크립트 파일 액션 추가
  setQuestionCount: (count: number) => void;
  setCurrentStep: (step: number) => void;
  goToNextStep: () => void;
  goToPrevStep: () => void;
  reset: () => void;
  uploadInterviewFiles: () => Promise<void>; // 파일 업로드 액션 추가
}

// 초기 상태
const initialState: InterviewSetupState = {
  currentStep: 1,
  interviewType: '',
  company: '',
  job: '',
  application: null,
  portfolio: null,
  scriptFile: null,
  questionCount: 5,
};

// Zustand 스토어 생성
export const useInterviewSetupStore = create<InterviewSetupState & InterviewSetupActions>((set, get) => ({
  ...initialState,

  // --- 액션 구현 ---
  setInterviewType: (type) => set({ interviewType: type, currentStep: 2 }),
  setCompany: (company) => set({ company }),
  setJob: (job) => set({ job }),
  setApplication: (file) => set({ application: file }),
  setPortfolio: (file) => set({ portfolio: file }),
  setScriptFile: (file) => set({ scriptFile: file }),
  setQuestionCount: (count) => set({ questionCount: count }),
  setCurrentStep: (step) => set({ currentStep: step }),
  
  goToNextStep: () => set(state => ({ currentStep: state.currentStep + 1 })),
  goToPrevStep: () => set(state => ({ currentStep: state.currentStep - 1 })),

  reset: () => set(initialState),

  uploadInterviewFiles: async () => {
    const state = get();
    const filesToUpload: File[] = [];
    const fileTypes: ('script' | 'resume' | 'portfolio')[] = [];

    if (state.application) {
      filesToUpload.push(state.application);
      fileTypes.push('resume');
    }
    if (state.portfolio) {
      filesToUpload.push(state.portfolio);
      fileTypes.push('portfolio');
    }
    if (state.scriptFile) {
      filesToUpload.push(state.scriptFile);
      fileTypes.push('script');
    }

    if (filesToUpload.length > 0) {
      try {
        // TODO: 업로드 로딩 상태 관리 필요
        console.log('Uploading files...', filesToUpload.map(f => f.name));
        const uploadedResponses = await DocumentsAPI.uploadFilesAPI(
          filesToUpload,
          state.company,
          state.job,
          fileTypes
        );
        console.log('Files uploaded successfully:', uploadedResponses);
        // 업로드 성공 후 필요한 추가 로직 (예: 업로드된 파일 정보 저장 등)
      } catch (error) {
        console.error('File upload failed:', error);
        // TODO: 에러 처리 로직 (사용자에게 알림 등)
        throw error; // 에러를 다시 던져서 상위 컴포넌트에서 처리할 수 있도록 함
      }
    }
  },
}));
