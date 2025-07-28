'use client';

import PageLayout from '@/components/layout/PageLayout';
import InterviewSession from '@/components/interview/session/InterviewSession';
import { useSearchParams } from 'react-router-dom';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';

  return (
    <PageLayout bg="bg-gray-900 text-white">
      <InterviewSession interviewType={interviewType} />
    </PageLayout>
  );
}
