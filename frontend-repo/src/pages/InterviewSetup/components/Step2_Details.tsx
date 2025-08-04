// src/pages/InterviewSetup/components/Step2_Details.tsx
'use client';

import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';
import Button from '@/shared/components/Button';

const mockCompanies = ['네이버', '카카오', '라인', '쿠팡', '토스'];
const mockJobs = ['프론트엔드 개발자', '백엔드 개발자', '데브옵스 엔지니어', '데이터 분석가', 'iOS 개발자'];

const selectStyles = "w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow";

export default function Step2_Details() {
  const company = useInterviewSetupStore((state) => state.company);
  const job = useInterviewSetupStore((state) => state.job);
  const setCompany = useInterviewSetupStore((state) => state.setCompany);
  const setJob = useInterviewSetupStore((state) => state.setJob);
  const goToNextStep = useInterviewSetupStore((state) => state.goToNextStep);

  const isReadyForNext = !!(company && job);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">상세 정보</h2>
        <p className="text-gray-600 mb-6">지원하시는 기업과 직무를 선택해주세요.</p>
        <div className="space-y-6">
          <div>
            <label htmlFor="company-select" className="block text-sm font-medium text-gray-700 mb-2">기업</label>
            <select
              id="company-select"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={selectStyles}
            >
              <option value="" disabled>지원하는 기업을 선택하세요 *</option>
              {mockCompanies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="job-select" className="block text-sm font-medium text-gray-700 mb-2">직무</label>
            <select
              id="job-select"
              value={job}
              onChange={(e) => setJob(e.target.value)}
              className={selectStyles}
            >
              <option value="" disabled>지원하는 직무를 선택하세요 *</option>
              {mockJobs.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="flex justify-end mt-10">
        <Button onClick={goToNextStep} disabled={!isReadyForNext}>
          다음 단계로
        </Button>
      </div>
    </div>
  );
}
