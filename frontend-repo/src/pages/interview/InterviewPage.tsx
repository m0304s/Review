'use client';

import PageLayout from '@/components/layout/PageLayout';
import InterviewMainContent from '@/components/interview/InterviewMainContent';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function InterviewPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    if (!isLoggedIn) {
      // 로그인되지 않았을 경우 리다이렉트하려면 아래 주석 해제
      // navigate('/auth/login');
    }
  }, [navigate]);

  return (
    <PageLayout bg="bg-gray-50">
      <InterviewMainContent />
    </PageLayout>
  );
}
