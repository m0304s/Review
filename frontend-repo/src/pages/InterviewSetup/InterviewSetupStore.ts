// src/store/interviewSetupStore.ts
import { create } from 'zustand';
import * as DocumentsAPI from '@/shared/api/documents';

// 각 문서의 상태 타입
interface DocumentState {
  file: File | null;
  uuid: string | null;
}

// 면접 설정에 사용될 상태의 타입 정의
interface InterviewSetupState {
  currentStep: number;
  interviewType: string;
  company: string;
  job: string;
  resume: DocumentState;
  portfolio: DocumentState;
  script: DocumentState;
  questionCount: number;
}

// 상태를 변경하는 액션의 타입 정의
interface InterviewSetupActions {
  setInterviewType: (type: string) => void;
  setCompany: (company: string) => void;
  setJob: (job: string) => void;
  setResume: (data: Partial<DocumentState>) => void;
  setPortfolio: (data: Partial<DocumentState>) => void;
  setScript: (data: Partial<DocumentState>) => void;
  setQuestionCount: (count: number) => void;
  setCurrentStep: (step: number) => void;
  goToNextStep: () => void;
  goToPrevStep: () => void;
  reset: () => void;
  uploadInterviewFiles: () => Promise<void>;
}

// 초기 상태
const initialDocumentState: DocumentState = { file: null, uuid: null };

const initialState: InterviewSetupState = {
  currentStep: 1,
  interviewType: '',
  company: '',
  job: '',
  resume: initialDocumentState,
  portfolio: initialDocumentState,
  script: initialDocumentState,
  questionCount: 5,
};

// Zustand 스토어 생성
export const useInterviewSetupStore = create<InterviewSetupState & InterviewSetupActions>((set, get) => ({
  ...initialState,

  // --- 액션 구현 ---
  setInterviewType: (type) => set({ interviewType: type }),
  setCompany: (company) => set({ company }),
  setJob: (job) => set({ job }),
  
  setResume: (data) => set({ resume: { file: data.file || null, uuid: data.uuid || null } }),
  setPortfolio: (data) => set({ portfolio: { file: data.file || null, uuid: data.uuid || null } }),
  setScript: (data) => set({ script: { file: data.file || null, uuid: data.uuid || null } }),

  setQuestionCount: (count) => set({ questionCount: count }),
  setCurrentStep: (step) => set({ currentStep: step }),
  
  goToNextStep: () => set(state => ({ currentStep: state.currentStep + 1 })),
  goToPrevStep: () => set(state => ({ currentStep: state.currentStep - 1 })),

  reset: () => set(initialState),

  uploadInterviewFiles: async () => {
    const { company, job, resume, portfolio, script } = get();
    const filesToUpload: File[] = [];
    const fileTypes: ('resume' | 'portfolio' | 'script')[] = [];

    if (resume.file) {
      filesToUpload.push(resume.file);
      fileTypes.push('resume');
    }
    if (portfolio.file) {
      filesToUpload.push(portfolio.file);
      fileTypes.push('portfolio');
    }
    if (script.file) {
      filesToUpload.push(script.file);
      fileTypes.push('script');
    }

    if (filesToUpload.length > 0) {
      try {
        console.log('Uploading files...', filesToUpload.map(f => f.name));
        const uploadedResponses = await DocumentsAPI.uploadFilesAPI(
          filesToUpload,
          company,
          job,
          fileTypes
        );
        console.log('Files uploaded successfully:', uploadedResponses);
        // TODO: 업로드된 파일의 UUID를 상태에 저장하는 로직 추가 필요
      } catch (error) {
        console.error('File upload failed:', error);
        throw error;
      }
    }
  },
}));
