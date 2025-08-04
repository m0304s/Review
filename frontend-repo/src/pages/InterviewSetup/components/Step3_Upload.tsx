// src/pages/InterviewSetup/components/Step3_Upload.tsx
'use client';

import type { ChangeEvent } from 'react';
import { useState } from 'react';
import { useInterviewSetupStore } from '../store';
import Button from '../shared/components/Button';
import FileInput from './FileInput'; // FileInput 컴포넌트를 import

export default function Step3_Upload() {
  const [isLoading, setIsLoading] = useState(false);

  const application = useInterviewSetupStore((state) => state.application);
  const portfolio = useInterviewSetupStore((state) => state.portfolio);
  const scriptFile = useInterviewSetupStore((state) => state.scriptFile);
  const setApplication = useInterviewSetupStore((state) => state.setApplication);
  const setPortfolio = useInterviewSetupStore((state) => state.setPortfolio);
  const setScriptFile = useInterviewSetupStore((state) => state.setScriptFile);
  const goToNextStep = useInterviewSetupStore((state) => state.goToNextStep);
  const uploadInterviewFiles = useInterviewSetupStore((state) => state.uploadInterviewFiles);

  const handleFileChange = (setter: (file: File | null) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setter(e.target.files[0]);
    }
  };

  const handleNextStep = async () => {
    setIsLoading(true);
    try {
      await uploadInterviewFiles();
      goToNextStep();
    } catch (error) {
      console.error('File upload failed in Step 3:', error);
      alert('파일 업로드 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">서류 업로드 (선택)</h2>
        <p className="text-gray-600 mb-6">AI가 참고할 수 있도록 관련 서류를 업로드해주세요.</p>
        <div className="space-y-4">
          <FileInput
            label="지원서 (Resume)"
            file={application}
            onFileChange={handleFileChange(setApplication)}
            onFileRemove={() => setApplication(null)}
            accept=".pdf,.docx"
          />
          <FileInput
            label="포트폴리오 (Portfolio)"
            file={portfolio}
            onFileChange={handleFileChange(setPortfolio)}
            onFileRemove={() => setPortfolio(null)}
            accept=".pdf,.docx"
          />
          <FileInput
            label="예상 질문 및 답변 스크립트"
            file={scriptFile}
            onFileChange={handleFileChange(setScriptFile)}
            onFileRemove={() => setScriptFile(null)}
            accept=".pdf,.txt,.doc,.docx"
          />
        </div>
      </div>
      <div className="flex justify-end mt-10">
        <Button onClick={handleNextStep} disabled={isLoading}>
          {isLoading ? '업로드 중...' : '다음 단계로'}
        </Button>
      </div>
    </div>
  );
}
