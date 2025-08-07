'use client';

import { useSearchParams } from 'react-router-dom';
import InterviewSession from './components/InterviewSession';
import Header from '../../shared/layout/Header';
import { useMemo } from 'react';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();

  const interviewSettings = useMemo(() => ({
    interviewType: searchParams.get('type') || 'behavioral',
    recruitUuid: searchParams.get('recruitUuid') || '',
    companyName: searchParams.get('companyName') || '',
    jobName: searchParams.get('jobName') || '',
    questionCount: Number(searchParams.get('count')) || 3,
    resumeUuid: searchParams.get('resumeUuid'),
    portfolioUuid: searchParams.get('portfolioUuid'),
    scriptFileUuid: searchParams.get('scriptFileUuid'),
  }), [searchParams]);

  const interviewUuid = searchParams.get('interviewUuid') || null;

  if (!interviewSettings.recruitUuid) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-red-500">잘못된 접근입니다. 면접 설정 정보를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <InterviewSession settings={interviewSettings} interviewUuid={interviewUuid} />
    </div>
  );
}
