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
  company: { uuid: string; name: string };
  job: { uuid: string; name: string };
  resume: DocumentState;
  portfolio: DocumentState;
  script: DocumentState;
  questionCount: number;
}

// 상태를 변경하는 액션의 타입 정의
interface InterviewSetupActions {
  setInterviewType: (type: string) => void;
  setCompany: (company: { uuid: string; name: string }) => void;
  setJob: (job: { uuid: string; name: string }) => void;
  setResume: (data: Partial<DocumentState>) => void;
  setPortfolio: (data: Partial<DocumentState>) => void;
  setScript: (data: Partial<DocumentState>) => void;
  setQuestionCount: (count: number) => void;
  setCurrentStep: (step: number) => void;
  goToNextStep: () => void;
  goToPrevStep: () => void;
  reset: () => void;
  startInterviewProcess: () => Promise<any>; // 외부에서 호출할 함수
}

// 초기 상태
const initialDocumentState: DocumentState = { file: null, uuid: null };

const initialState: InterviewSetupState = {
  currentStep: 1,
  interviewType: '',
  company: { uuid: '', name: '' },
  job: { uuid: '', name: '' },
  resume: initialDocumentState,
  portfolio: initialDocumentState,
  script: initialDocumentState,
  questionCount: 1,
};

// Zustand 스토어 생성
export const useInterviewSetupStore = create<InterviewSetupState & InterviewSetupActions>((set, get) => ({
  ...initialState,

  // --- 액션 구현 ---
  setInterviewType: (type) => set({ interviewType: type }),
  setCompany: (company) => set({ company, job: { uuid: '', name: '' } }),
  setJob: (job) => set({ job }),
  
  setResume: (data) => set(state => ({ resume: { ...state.resume, ...data } })),
  setPortfolio: (data) => set(state => ({ portfolio: { ...state.portfolio, ...data } })),
  setScript: (data) => set(state => ({ script: { ...state.script, ...data } })),

  setQuestionCount: (count) => set({ questionCount: count }),
  setCurrentStep: (step) => set({ currentStep: step }),
  
  goToNextStep: () => set(state => ({ currentStep: state.currentStep + 1 })),
  goToPrevStep: () => set(state => ({ currentStep: state.currentStep - 1 })),

  reset: () => set(initialState),

  // 면접 시작 프로세스 전체를 관리하는 함수
  startInterviewProcess: async () => {
    const { interviewType, company, job, resume, portfolio, script, questionCount } = get();

    // 1. 새로 업로드할 파일이 있는지 확인하고 업로드
    const filesToUpload: { file: File; type: 'resume' | 'portfolio' | 'script' }[] = [];
    if (resume.file) filesToUpload.push({ file: resume.file, type: 'resume' });
    if (portfolio.file) filesToUpload.push({ file: portfolio.file, type: 'portfolio' });
    if (script.file) filesToUpload.push({ file: script.file, type: 'script' });

    const uploadedUuids: Partial<Record<'resume' | 'portfolio' | 'script', string>> = {};

    if (filesToUpload.length > 0) {
      try {
        const fileObjects = filesToUpload.map(item => item.file);
        const fileTypes = filesToUpload.map(item => item.type);
        
        const uploadedResponses = await DocumentsAPI.uploadFilesAPI(
          fileObjects,
          company.name,
          job.name,
          fileTypes
        );
        
        uploadedResponses.forEach(res => {
          if (res.fileType === 'RESUME') uploadedUuids.resume = res.fileUuid;
          else if (res.fileType === 'PORTFOLIO') uploadedUuids.portfolio = res.fileUuid;
          else if (res.fileType === 'SCRIPT') uploadedUuids.script = res.fileUuid;
        });

      } catch (error) {
        console.error('파일 업로드 중 오류 발생:', error);
        throw new Error('파일 업로드에 실패했습니다.');
      }
    }

    // 2. 최종적으로 면접 세션 생성에 필요한 데이터 조합
    const finalResumeUuid = uploadedUuids.resume || resume.uuid;
    const finalPortfolioUuid = uploadedUuids.portfolio || portfolio.uuid;
    const finalScriptUuid = uploadedUuids.script || script.uuid;

    const sessionData = {
      interviewType,
      companyUuid: company.uuid,
      jobUuid: job.uuid,
      resumeUuid: finalResumeUuid,
      portfolioUuid: finalPortfolioUuid,
      scriptUuid: finalScriptUuid,
      questionCount,
    };

    console.log('면접 세션 생성 요청 데이터:', sessionData);

    try {
      // 3. 면접 세션 생성 API 호출 (가상의 API 함수)
      // const sessionResult = await InterviewAPI.createInterviewSessionAPI(sessionData);
      // console.log('면접 세션 생성 성공:', sessionResult);
      // return sessionResult;

      // --- 현재 createInterviewSessionAPI가 없으므로 임시 모킹 ---
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockSessionResult = {
        interviewUuid: `mock-uuid-${Date.now()}`,
        questions: [
          { question: '자기소개를 해보세요.' },
          { question: '우리 회사에 지원한 동기는 무엇인가요?' },
        ],
      };
      console.log('Mock 면접 세션 생성 성공:', mockSessionResult);
      return mockSessionResult;
      // --- 모킹 끝 ---

    } catch (error) {
      console.error('면접 세션 생성 실패:', error);
      throw new Error('면접 세션을 생성하는 데 실패했습니다.');
    }
  },
}));