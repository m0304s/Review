'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import InterviewGuideContent from '@/pages/InterviewGuide/components/InterviewGuideContent';
import Header from '@/shared/layout/Header';
import apiClient from '@/shared/api/client';
import { useAuthStore } from '@/shared/store/authStore';

export default function InterviewGuidePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [interviewData, setInterviewData] = useState({
    company: '',
    job: '',
    interviewType: '',
    count: 0,
  });
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [lastInterviewUuid, setLastInterviewUuid] = useState<string | null>(null);

  useEffect(() => {
    const fetchInterviewData = async () => {
      const recruitmentId = searchParams.get('recruitmentId');
      if (recruitmentId) {
        try {
          const response = await apiClient.get(`/api/recruitments/${recruitmentId}`);
          const data = response.data.data;
          setInterviewData({
            company: data.companyName,
            job: data.jobName,
            interviewType: data.interviewType,
            count: data.questionCount,
          });
        } catch (error) {
          console.error('Failed to fetch interview data:', error);
          // Handle error (e.g., show a notification, redirect)
        }
      }
    };

    fetchInterviewData();
  }, [searchParams]);

  const handleReadyChange = (ready: boolean) => {
    setIsReady(ready);
  };

  const handleStartInterview = async () => {
    if (!isReady) return;

    const recruitmentId = searchParams.get('recruitmentId');
    if (!recruitmentId || !user) return;

    try {
      const response = await apiClient.post('/api/interviews', {
        userId: user.userId,
        recruitmentId: parseInt(recruitmentId),
      });
      const interviewUuid = response.data.data.interviewUuid;
      setLastInterviewUuid(interviewUuid);

      // Start countdown
      let count = 3;
      setCountdown(count);
      const interval = setInterval(() => {
        count -= 1;
        setCountdown(count);
        if (count === 0) {
          clearInterval(interval);
          navigate(`/interview/${interviewUuid}`);
        }
      }, 1000);
    } catch (error) {
      console.error('Failed to start interview:', error);
      // Handle error
    }
  };

  const displayInterviewType =
    interviewData.interviewType === 'BASIC'
      ? '기본'
      : interviewData.interviewType === 'PERSONALITY'
        ? '인성'
        : '직무';

  return (
    <div className="min-h-screen w-full animated-gradient-bg">
      <Header />
      <main className="px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">AI 면접 준비</h1>
            <p className="text-md text-gray-600 mt-2">
              최상의 결과를 위해, 시작 전 안내사항을 꼼꼼히 확인해주세요.
            </p>
          </div>
          <InterviewGuideContent
            company={interviewData.company}
            job={interviewData.job}
            displayInterviewType={displayInterviewType}
            count={interviewData.count}
            isReady={isReady}
            countdown={countdown}
            handleReadyChange={handleReadyChange}
            handleStartInterview={handleStartInterview}
          />
        </div>
      </main>
    </div>
  );
}
