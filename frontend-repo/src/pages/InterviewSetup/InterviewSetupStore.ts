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
  startInterviewProcess: () => Promise<any>; // 이름 변경 및 역할 확장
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

export const useInterviewSetupStore = create<InterviewSetupState & InterviewSetupActions>((set, get) => ({
  ...initialState,

  // --- 기본 액션 구현 ---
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

  // --- 핵심 로직: 2단계 절차 구현 ---
  startInterviewProcess: async () => {
    const { interviewType, company, job, resume, portfolio, script, questionCount } = get();

    // --- 1단계: 신규 파일 선-업로드 ---
    const filesToUpload: { file: File; type: 'resume' | 'portfolio' | 'script' }[] = [];
    if (resume.file) filesToUpload.push({ file: resume.file, type: 'resume' });
    if (portfolio.file) filesToUpload.push({ file: portfolio.file, type: 'portfolio' });
    if (script.file) filesToUpload.push({ file: script.file, type: 'script' });

    const uploadedUuids: Partial<Record<'resume' | 'portfolio' | 'script', string>> = {};

    if (filesToUpload.length > 0) {
      try {
        const fileObjects = filesToUpload.map(item => item.file);
        const fileTypes = filesToUpload.map(item => item.type);
        
        const uploadResults = await DocumentsAPI.uploadFilesAPI(
          fileObjects,
          company.name,
          job.name,
          fileTypes
        );
        
        // 응답 결과를 안전하게 파싱하여 UUID 매핑
        uploadResults.forEach(result => {
          // 서버 응답 fileType이 대문자일 수 있으므로 소문자로 변환하여 매칭
          const type = result.fileType?.toLowerCase() as 'resume' | 'portfolio' | 'script';
          if (type && result.fileUuid) {
            uploadedUuids[type] = result.fileUuid;
          }
        });

      } catch (error) {
        console.error('파일 업로드 단계에서 오류 발생:', error);
        throw new Error('파일 업로드에 실패했습니다. 다시 시도해주세요.');
      }
    }

    // --- 2단계: 최종 데이터 취합 및 면접 세션 생성 ---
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

    console.log('최종 면접 세션 생성 요청 데이터:', sessionData);

    try {
      // TODO: 실제 면접 세션 생성 API 호출로 교체 필요
      // const sessionResult = await InterviewAPI.createInterviewSession(sessionData);
      // return sessionResult;

      // --- 현재 createInterviewSessionAPI가 없으므로 임시 모킹 ---
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockSessionResult = {
        interviewUuid: `mock-uuid-${Date.now()}`,
        questions: Array.from({ length: questionCount }, (_, i) => ({
          question: `면접 질문 ${i + 1}`
        })),
      };
      console.log('Mock 면접 세션 생성 성공:', mockSessionResult);
      return mockSessionResult;
      // --- 모킹 끝 ---

    } catch (error) {
      console.error('면접 세션 생성 단계에서 오류 발생:', error);
      throw new Error('면접 세션을 생성하는 데 실패했습니다.');
    }
  },
}));