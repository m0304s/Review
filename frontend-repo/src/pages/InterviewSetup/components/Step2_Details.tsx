// src/pages/InterviewSetup/components/Step2_Details.tsx
'use client';

import { useInterviewSetupStore } from '../InterviewSetupStore';
import Button from '@/shared/components/Button';
import SearchableDropdown from '@/shared/components/SearchableDropdown';

const mockCompanies = [
  '네이버', 
  '카카오', 
  '라인', 
  '쿠팡', 
  '토스',
  '현대자동차',
  '현대오토에버',
  '현대건설',
  '현대해상화재보험',
  '현대종합금속',
  '현대하이라이프손해사정',
  '삼성전자',
  '삼성SDS',
  'LG전자',
  'LG CNS',
  'SK하이닉스',
  'SK C&C',
  '구글',
  '애플',
  '마이크로소프트',
  '아마존',
  '메타',
  '테슬라'
];

const mockJobs = [
  '프론트엔드 개발자',
  '백엔드 개발자',
  '풀스택 개발자',
  '데브옵스 엔지니어',
  '데이터 분석가',
  '데이터 엔지니어',
  'iOS 개발자',
  '안드로이드 개발자',
  'AI/ML 엔지니어',
  '시스템 엔지니어',
  '네트워크 엔지니어',
  '보안 엔지니어',
  'QA 엔지니어',
  'UI/UX 디자이너',
  '프로덕트 매니저',
  '기술 지원 엔지니어',
  '클라우드 엔지니어',
  '블록체인 개발자',
  '게임 개발자',
  '임베디드 개발자'
];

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
          <SearchableDropdown
            label="기업"
            placeholder="지원하는 기업을 선택하세요"
            options={mockCompanies}
            value={company}
            onChange={setCompany}
            required
          />
          <SearchableDropdown
            label="직무"
            placeholder="지원하는 직무를 선택하세요"
            options={mockJobs}
            value={job}
            onChange={setJob}
            required
          />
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
