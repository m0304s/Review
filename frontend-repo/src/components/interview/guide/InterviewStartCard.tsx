// src/components/interview/guide/InterviewStartCard.tsx
'use client';

import { useSearchParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import DeviceTestSection from './DeviceTestSection';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function InterviewStartCard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);

  const interviewType = searchParams.get('type') || 'Unknown';
  const job = searchParams.get('job') || 'N/A';
  const company = searchParams.get('company') || 'N/A';
  const count = searchParams.get('count') || '5';

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      navigate(
        `/interview/session?type=${interviewType}&job=${job}&company=${company}&count=${count}`,
      );
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, navigate, interviewType, job, company, count]);

  const handleStartCountdown = () => {
    setCountdown(5);
  };

  return (
    <>
      <Card>
        <div className="p-4">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
            장비 테스트
          </h2>
          <div className="my-4 p-4 bg-gray-50 rounded-lg text-sm">
            <p>
              <strong>유형:</strong> {interviewType}
            </p>
            <p>
              <strong>직무:</strong> {job}
            </p>
            <p>
              <strong>기업:</strong> {company}
            </p>
            <p>
              <strong>질문 수:</strong> {count}개
            </p>
          </div>
          <DeviceTestSection onReadyChange={setIsReady} />
          <div className="text-center pt-4 space-x-4">
            <Button
              onClick={handleStartCountdown}
              disabled={!isReady}
              size="lg"
            >
              면접 시작하기
            </Button>
            <Button onClick={handleStartCountdown} size="lg" variant="outline">
              (테스트) 권한 없이 시작
            </Button>
          </div>
          {!isReady && (
            <p className="text-sm text-red-600 mt-2">
              카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.
            </p>
          )}
        </div>
      </Card>

      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="text-center text-white">
            <p className="text-2xl mb-4">면접이 곧 시작됩니다.</p>
            <p className="text-8xl font-bold">{countdown}</p>
          </div>
        </div>
      )}
    </>
  );
}
