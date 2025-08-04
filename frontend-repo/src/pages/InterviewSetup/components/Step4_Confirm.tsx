// src/pages/InterviewSetup/components/Step4_Confirm.tsx

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterviewSetupStore } from '@/pages/InterviewSetup/store';
import Button from '@/shared/components/Button';
import { Clock } from 'lucide-react';
import InfoItem from '@/pages/InterviewSetup/components/InfoItem'; // InfoItem 컴포넌트를 import

export default function Step4_Confirm() {
  const navigate = useNavigate();
  const interviewType = useInterviewSetupStore((state) => state.interviewType);
  const company = useInterviewSetupStore((state) => state.company);
  const job = useInterviewSetupStore((state) => state.job);
  const application = useInterviewSetupStore((state) => state.application);
  const portfolio = useInterviewSetupStore((state) => state.portfolio);
  const scriptFile = useInterviewSetupStore((state) => state.scriptFile);
  const questionCount = useInterviewSetupStore((state) => state.questionCount);
  const setQuestionCount = useInterviewSetupStore((state) => state.setQuestionCount);
  const uploadInterviewFiles = useInterviewSetupStore((state) => state.uploadInterviewFiles);

  const interviewTypeMap: { [key: string]: string } = {
    'behavioral': '인성 면접',
    'tech': '직무 면접',
    'presentation': 'PT 면접',
  };
  const displayInterviewType = interviewTypeMap[interviewType] || interviewType;

  // 예상 소요 시간 계산
  const estimatedTime = useMemo(() => {
    const timePerQuestion = 3; // 질문당 평균 3분
    return questionCount * timePerQuestion;
  }, [questionCount]);

  const handleStartInterview = async () => {
    try {
      await uploadInterviewFiles();
      navigate(`/interview/guide?type=${interviewType}&job=${job}&company=${company}&count=${questionCount}`);
    } catch (error) {
      console.error('Error during file processing before interview start:', error);
      alert('파일 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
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
                <InfoItem label="기업" value={company} />
                <InfoItem label="직무" value={job} />
                <InfoItem label="지원서" value={application?.name || null} />
                <InfoItem label="포트폴리오" value={portfolio?.name || null} />
                <InfoItem label="답변 스크립트" value={scriptFile?.name || null} />
              </dl>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-2">질문 개수</h3>
            <div className="p-4 border rounded-lg bg-gray-50/80">
              <div className="flex items-center justify-center space-x-4 mb-2">
                <span className="text-2xl font-bold text-blue-600">{questionCount}개</span>
              </div>
              <input
                type="range"
                min="1"
                max="5" // 최대 질문 개수를 5개로 수정
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
                <span>1</span>
                <span>5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end mt-10">
        <div className="flex items-center text-sm text-gray-600 font-semibold mb-2">
          <Clock className="w-4 h-4 mr-2" />
          <span>예상 소요 시간: 약 {estimatedTime}분</span>
        </div>
        <Button onClick={handleStartInterview} size="lg">
          면접 시작하기
        </Button>
      </div>
    </div>
  );
}
