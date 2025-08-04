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
  scriptFile: File | null;
  questionCount: number;
  uploadedFiles: Array<{
    fileUuid: string;
    fileUrl: string;
    uploadedAt: string;
    fileType: string;
    originalName: string;
  }>;
  isUploading: boolean;
  uploadError: string | null;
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
  uploadedFiles: [],
  isUploading: false,
  uploadError: null,
};

// Zustand 스토어 생성
export const useInterviewSetupStore = create<InterviewSetupState & InterviewSetupActions>((set, get) => ({
  ...initialState,

  // --- 액션 구현 ---
  setInterviewType: (type) => set({ interviewType: type }),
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
      set({ isUploading: true, uploadError: null });
      try {
        console.log('Uploading files...', filesToUpload.map(f => f.name));
        const uploadedResponses = await DocumentsAPI.uploadFilesAPI(
          filesToUpload,
          state.company,
          state.job,
          fileTypes
        );
        
        // 업로드된 파일 정보를 원본 파일명과 함께 저장
        const uploadedFilesWithNames = uploadedResponses.map((response, index) => ({
          ...response,
          originalName: filesToUpload[index].name,
        }));
        
        set({ 
          uploadedFiles: uploadedFilesWithNames,
          isUploading: false,
          uploadError: null 
        });
        
        console.log('Files uploaded successfully:', uploadedFilesWithNames);
      } catch (error) {
        console.error('File upload failed:', error);
        set({ 
          isUploading: false, 
          uploadError: error instanceof Error ? error.message : '파일 업로드 중 오류가 발생했습니다.' 
        });
        throw error;
      }
    }
  },
}));
