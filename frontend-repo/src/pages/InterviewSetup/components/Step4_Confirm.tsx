// src/pages/InterviewSetup/components/Step4_Confirm.tsx
'use client';

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterviewSetupStore } from '../InterviewSetupStore';
import Button from '@/shared/components/Button';
import { Clock, Loader } from 'lucide-react';
import InfoItem from './InfoItem';

export default function Step4_Confirm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const {
    interviewType,
    company,
    job,
    resume,
    portfolio,
    script,
    questionCount,
    setQuestionCount,
    startInterviewProcess, // 새로 만든 함수를 가져옴
  } = useInterviewSetupStore();

  const interviewTypeMap: { [key: string]: string } = {
    'behavioral': '인성 면접',
    'tech': '직무 면접',
    'presentation': 'PT 면접',
  };
  const displayInterviewType = interviewTypeMap[interviewType] || interviewType;

  const isPT = interviewType === 'presentation';
  const timePerQuestion = isPT ? 15 : 4;
  const maxQuestionCount = isPT ? 3 : 5;
  const minQuestionCount = 1;

  const safeQuestionCount = Math.max(minQuestionCount, Math.min(questionCount, maxQuestionCount));

  const estimatedTime = useMemo(() => {
    return safeQuestionCount * timePerQuestion;
  }, [safeQuestionCount, timePerQuestion]);

  const handleStartInterview = async () => {
    setIsLoading(true);
    try {
      // 1. 스토어의 통합된 함수 호출
      const sessionResult = await startInterviewProcess();
      
      // 2. API 응답을 세션 스토리지에 저장 (다음 페이지에서 사용)
      const storeKey = `interview_${sessionResult.interviewUuid}`;
      sessionStorage.setItem(storeKey, JSON.stringify(sessionResult));

      // 3. URL 쿼리 파라미터 구성
      const params = new URLSearchParams();
      params.set('type', interviewType);
      params.set('interviewUuid', sessionResult.interviewUuid);
      params.set('storeKey', storeKey); // 세션 스토리지 키 전달

      // 4. 다음 페이지로 이동
      navigate(`/interview/guide?${params.toString()}`);

    } catch (error) {
      console.error('면접 시작 프로세스 중 오류 발생:', error);
      alert((error as Error).message || '면접을 시작하는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const getFileName = (docState: { file: File | null, uuid: string | null }): string | null => {
    if (docState.file) return docState.file.name;
    if (docState.uuid) return `기존 파일 (${docState.uuid.substring(0, 8)}...)`;
    return '없음';
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">최종 확인</h2>
        <p className="text-gray-600 mb-6">설정하신 내용을 확인하고 면접을 시작하세요.</p>
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">선택 정보</h3>
            <div className="p-4 border rounded-lg bg-gray-50/80">
              <dl>
                <InfoItem label="면접 유형" value={displayInterviewType} />
                <InfoItem label="기업" value={company.name || '미선택'} />
                <InfoItem label="직무" value={job.name || '미선택'} />
                <InfoItem label="지원서" value={getFileName(resume)} />
                <InfoItem label="포트폴리오" value={getFileName(portfolio)} />
                <InfoItem label="답변 스크립트" value={getFileName(script)} />
              </dl>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-2">질문 개수</h3>
            <div className="p-4 border rounded-lg bg-gray-50/80">
              <div className="flex items-center justify-center space-x-4 mb-2">
                <span className="text-2xl font-bold text-blue-600">{safeQuestionCount}개</span>
              </div>
              <input
                type="range"
                min="1"
                max={maxQuestionCount}
                value={safeQuestionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
                <span>1</span>
                <span>{maxQuestionCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end mt-10">
        <Button onClick={handleStartInterview} size="lg" className="mb-2" disabled={isLoading}>
          {isLoading && <Loader className="animate-spin mr-2" />}
          {isLoading ? '처리 중...' : '면접 시작하기'}
        </Button>
        <div className="flex items-center text-sm text-gray-600 font-semibold">
          <Clock className="w-4 h-4 mr-2" />
          <span>예상 소요 시간: 약 {estimatedTime}분</span>
        </div>
      </div>
    </div>
  );
}