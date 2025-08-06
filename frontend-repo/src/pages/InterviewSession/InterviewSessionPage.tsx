'use client';

import { useSearchParams } from 'react-router-dom';
import InterviewSession from '@/pages/InterviewSession/components/InterviewSession';
import Header from '@/shared/layout/Header';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();

  // 1. URL로부터 면접 설정 값들을 모두 읽어옴
  const interviewSettings = {
    interviewType: searchParams.get('type') || 'behavioral',
    recruitUuid: searchParams.get('recruitUuid') || '',
    companyName: searchParams.get('companyName') || '',
    jobName: searchParams.get('jobName') || '',
    questionCount: Number(searchParams.get('count')) || 3,
    resumeUuid: searchParams.get('resumeUuid'),
    portfolioUuid: searchParams.get('portfolioUuid'),
    scriptFileUuid: searchParams.get('scriptFileUuid'),
  };

  // 필수 값이 없으면 에러 처리 또는 리디렉션 (여기서는 간단히 에러 메시지)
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
      {/* 2. 설정 값 전체를 InterviewSession 컴포넌트로 전달 */}
      <InterviewSession settings={interviewSettings} />
    </div>
  );
}
