// src/components/interview/setup/Step3_Upload.tsx
'use client';

import type { ChangeEvent } from 'react';
import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';
import Button from '@/shared/components/Button';

const FileInput = ({ label, file, onFileChange, onFileRemove, accept, isRequired }: { label:string, file: File | null, onFileChange: (e: ChangeEvent<HTMLInputElement>) => void, onFileRemove: () => void, accept: string, isRequired?: boolean }) => (
  <div className="p-4 border rounded-lg bg-white">
    <h4 className="font-semibold text-gray-800 mb-2">
      {label}
      {isRequired && <span className="text-red-500 ml-1">*</span>}
    </h4>
    {!file ? (
      <label className="w-full flex justify-center px-4 py-6 bg-gray-50 text-blue-500 rounded-lg shadow-sm tracking-wide uppercase border border-blue-200 cursor-pointer hover:bg-blue-100 hover:text-blue-600">
        <span className="ml-2 text-base leading-normal">파일 선택</span>
        <input type='file' className="hidden" accept={accept} onChange={onFileChange} />
      </label>
    ) : (
      <div className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
        <div className="flex items-center space-x-2 overflow-hidden">
          <span className="text-sm text-gray-700 truncate">{file.name}</span>
        </div>
        <button onClick={onFileRemove} className="text-gray-500 hover:text-red-600 flex-shrink-0 ml-2">X</button>
      </div>
    )}
  </div>
);

const Step = ({ title, number, children }: { title: string, number: number, children: React.ReactNode }) => (
    <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <span className="bg-blue-600 text-white rounded-full w-6 h-6 inline-flex items-center justify-center mr-2">{number}</span>
            {title}
        </h3>
        <div className="pl-8">{children}</div>
    </div>
);

export default function Step3_Upload() {
  const { application, portfolio, scriptFile, setApplication, setPortfolio, setScriptFile, goToNextStep, goToPrevStep } = useInterviewSetupStore();

  const handleFileChange = (setter: (file: File | null) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setter(e.target.files[0]);
    }
  };

  return (
    <Step title="서류 업로드 (선택)" number={3}>
      <div className="space-y-4 animate-fade-in">
        <FileInput 
          label="지원서" 
          file={application} 
          onFileChange={handleFileChange(setApplication)} 
          onFileRemove={() => setApplication(null)} 
          accept=".pdf" 
        />
        <FileInput 
          label="포트폴리오" 
          file={portfolio} 
          onFileChange={handleFileChange(setPortfolio)} 
          onFileRemove={() => setPortfolio(null)} 
          accept=".pdf" 
        />
        <FileInput 
          label="답변 스크립트" 
          file={scriptFile} 
          onFileChange={handleFileChange(setScriptFile)} 
          onFileRemove={() => setScriptFile(null)} 
          accept=".pdf,.txt,.doc,.docx" // 스크립트 파일 형식에 맞게 조정
          isRequired={false} // 답변 스크립트는 선택 사항
        />
      </div>
      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={goToPrevStep}>이전</Button>
        <Button onClick={goToNextStep}>다음</Button>
      </div>
    </Step>
  );
}
