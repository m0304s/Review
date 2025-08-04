// src/components/interview/setup/Step2_Details.tsx
'use client';

import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';
import Button from '@/shared/components/Button';

const mockCompanies = ['네이버', '카카오', '라인', '쿠팡', '토스'];
const mockJobs = ['프론트엔드 개발자', '백엔드 개발자', '데브옵스 엔지니어', '데이터 분석가', 'iOS 개발자'];

const Step = ({ title, number, children }: { title: string, number: number, children: React.ReactNode }) => (
    <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <span className="bg-blue-600 text-white rounded-full w-6 h-6 inline-flex items-center justify-center mr-2">{number}</span>
            {title}
        </h3>
        <div className="pl-8">{children}</div>
    </div>
);

export default function Step2_Details() {
  const { company, job, setCompany, setJob, goToNextStep, goToPrevStep } = useInterviewSetupStore();

  const isReadyForNext = !!(company && job);

  return (
    <Step title="상세 정보 입력" number={2}>
      <div className="space-y-4 animate-fade-in">
        <select 
          value={company} 
          onChange={(e) => setCompany(e.target.value)} 
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">기업 선택 *</option>
          {mockCompanies.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select 
          value={job} 
          onChange={(e) => setJob(e.target.value)} 
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">직무 선택 *</option>
          {mockJobs.map(j => <option key={j} value={j}>{j}</option>)}
        </select>
      </div>
      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={goToPrevStep}>이전</Button>
        <Button onClick={goToNextStep} disabled={!isReadyForNext}>다음</Button>
      </div>
    </Step>
  );
}
