// src/pages/InterviewSetup/components/Step2_Details.tsx
'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useInterviewSetupStore } from '../InterviewSetupStore';
import * as RecruitmentAPI from '@/shared/api/recruitment';
import Button from '@/shared/components/Button';
import { Search } from 'lucide-react';

const selectStyles = "w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow disabled:bg-gray-200";
const searchInputStyles = "w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function Step2_Details() {
  const { company, job, setCompany, setJob, goToNextStep } = useInterviewSetupStore();
  const [companySearch, setCompanySearch] = useState('');
  const [jobSearch, setJobSearch] = useState('');

  // --- 데이터 페칭 ---
  const { data: companies, isLoading: isLoadingCompanies } = useQuery({
    queryKey: ['companies'],
    queryFn: RecruitmentAPI.getCompaniesAPI,
    staleTime: Infinity,
  });

  const { data: jobs, isLoading: isLoadingJobs } = useQuery({
    queryKey: ['jobs', company.uuid],
    queryFn: () => RecruitmentAPI.getJobsAPI(company.uuid),
    enabled: !!company.uuid,
    staleTime: 5 * 60 * 1000,
  });

  // --- 필터링 로직 (선택된 항목 유지) ---
  const filteredCompanies = useMemo(() => {
    const filtered = companies?.filter(c =>
      c.enterpriseName.toLowerCase().includes(companySearch.toLowerCase())
    ) || [];
    
    // 만약 선택된 회사가 필터링 목록에 없다면, 추가해준다.
    if (company.uuid && !filtered.some(c => c.enterpriseUuid === company.uuid)) {
      const selectedCompany = companies?.find(c => c.enterpriseUuid === company.uuid);
      if (selectedCompany) {
        return [selectedCompany, ...filtered];
      }
    }
    return filtered;
  }, [companies, companySearch, company.uuid]);

  const filteredJobs = useMemo(() => {
    const filtered = jobs?.filter(j =>
      j.position.toLowerCase().includes(jobSearch.toLowerCase())
    ) || [];

    // 만약 선택된 직무가 필터링 목록에 없다면, 추가해준다.
    if (job.uuid && !filtered.some(j => j.recruitUuid === job.uuid)) {
      const selectedJob = jobs?.find(j => j.recruitUuid === job.uuid);
      if (selectedJob) {
        return [selectedJob, ...filtered];
      }
    }
    return filtered;
  }, [jobs, jobSearch, job.uuid]);

  // --- 이벤트 핸들러 ---
  const handleCompanyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedUuid = e.target.value;
    const selectedCompany = companies?.find(c => c.enterpriseUuid === selectedUuid);
    if (selectedCompany) {
      setCompany({ uuid: selectedCompany.enterpriseUuid, name: selectedCompany.enterpriseName });
      setJobSearch(''); // 회사 바꾸면 직무 검색어 초기화
    }
  };

  const handleJobChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedUuid = e.target.value;
    const selectedJob = jobs?.find(j => j.recruitUuid === selectedUuid);
    if (selectedJob) {
      setJob({ uuid: selectedJob.recruitUuid, name: selectedJob.position });
    }
  };

  const isReadyForNext = !!(company.uuid && job.uuid);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">상세 정보</h2>
        <p className="text-gray-600 mb-6">지원하시는 기업과 직무를 검색하고 선택해주세요.</p>
        <div className="space-y-6">
          {/* 기업 선택 */}
          <div>
            <label htmlFor="company-search" className="block text-sm font-medium text-gray-700 mb-2">기업</label>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="company-search"
                placeholder="기업명 검색..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className={searchInputStyles}
                disabled={isLoadingCompanies}
              />
            </div>
            <select
              id="company-select"
              value={company.uuid}
              onChange={handleCompanyChange}
              className={selectStyles}
              disabled={isLoadingCompanies}
            >
              <option value="" disabled>기업을 선택하세요 *</option>
              {isLoadingCompanies && <option>불러오는 중...</option>}
              {filteredCompanies?.map(c => (
                <option key={c.enterpriseUuid} value={c.enterpriseUuid}>{c.enterpriseName}</option>
              ))}
            </select>
          </div>
          {/* 직무 선택 */}
          <div>
            <label htmlFor="job-search" className="block text-sm font-medium text-gray-700 mb-2">직무</label>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="job-search"
                placeholder="직무 검색..."
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                className={searchInputStyles}
                disabled={!company.uuid || isLoadingJobs}
              />
            </div>
            <select
              id="job-select"
              value={job.uuid}
              onChange={handleJobChange}
              className={selectStyles}
              disabled={!company.uuid || isLoadingJobs}
            >
              <option value="" disabled>직무를 선택하세요 *</option>
              {!company.uuid && <option disabled>기업을 먼저 선택하세요</option>}
              {company.uuid && isLoadingJobs && <option>불러오는 중...</option>}
              {filteredJobs?.map(j => (
                <option key={j.recruitUuid} value={j.recruitUuid}>{j.position}</option>
              ))}
              {company.uuid && !isLoadingJobs && filteredJobs?.length === 0 && (
                <option disabled>{jobSearch ? '검색 결과가 없습니다' : '채용 정보가 없습니다'}</option>
              )}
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
