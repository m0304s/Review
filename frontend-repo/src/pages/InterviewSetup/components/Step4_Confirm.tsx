// src/components/interview/setup/Step4_Confirm.tsx
'use client';

import { useNavigate } from 'react-router-dom';
import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';
import Button from '@/shared/components/Button';

const Step = ({ title, number, children }: { title: string, number: number, children: React.ReactNode }) => (
    <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <span className="bg-blue-600 text-white rounded-full w-6 h-6 inline-flex items-center justify-center mr-2">{number}</span>
            {title}
        </h3>
        <div className="pl-8">{children}</div>
    </div>
);

const InfoItem = ({ label, value }: { label: string, value: string | null }) => (
  <div className="flex justify-between py-2 border-b">
    <dt className="text-gray-600">{label}</dt>
    <dd className="text-gray-800 font-medium">{value || '선택 안함'}</dd>
  </div>
);

export default function Step4_Confirm() {
  const navigate = useNavigate();
  const { 
    interviewType, company, job, application, portfolio, scriptFile, 
    questionCount, setQuestionCount, goToPrevStep, reset, uploadInterviewFiles 
  } = useInterviewSetupStore();

  // 면접 유형 ID를 사용자 친화적인 이름으로 매핑
  const interviewTypeMap: { [key: string]: string } = {
    'behavioral': '인성 면접',
    'tech': '직무 면접',
    'presentation': 'PT 면접',
  };
  const displayInterviewType = interviewTypeMap[interviewType] || interviewType;

  const handleStartInterview = async () => {
    try {
      // 파일 업로드 (파일이 있을 경우에만 시도)
      await uploadInterviewFiles();
      console.log('Files processed, navigating to interview guide.');
    } catch (error) {
      console.error('Error during file processing before interview start:', error);
      alert('파일 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
      return; // 오류 발생 시 페이지 이동 중단
    }

    // 스토어 상태 초기화
    reset();
    // 면접 가이드 페이지로 이동
    navigate(`/interview/guide?type=${interviewType}&job=${job}&company=${company}&count=${questionCount}`);
  };

  return (
    <Step title="최종 확인" number={4}>
      <div className="space-y-6 animate-fade-in">
        <dl className="divide-y divide-gray-200">
          <InfoItem label="면접 유형" value={displayInterviewType} />
          <InfoItem label="기업" value={company} />
          <InfoItem label="직무" value={job} />
          <InfoItem label="지원서" value={application?.name || null} />
          <InfoItem label="포트폴리오" value={portfolio?.name || null} />
          <InfoItem label="답변 스크립트" value={scriptFile?.name || null} />
        </dl>

        <div>
          <h4 className="font-semibold text-gray-800 mb-2">질문 개수 선택</h4>
          <div className="px-4 py-2 border rounded-lg">
            <div className="flex items-center justify-center space-x-4 mb-2">
              <span className="text-lg font-bold text-blue-600">{questionCount}개</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1개</span>
              <span>10개</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={goToPrevStep}>이전</Button>
        <Button onClick={handleStartInterview} size="lg">면접 시작하기</Button>
      </div>
    </Step>
  );
}
