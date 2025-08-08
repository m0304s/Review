'use client';

import { useNavigate } from 'react-router-dom';
import Button from '@/shared/components/Button';
import { motion } from 'framer-motion';
import { PartyPopper, BarChart3 } from 'lucide-react';

interface CompletionScreenProps {
  resultId: string | null;
  interviewType: string;
}

export default function CompletionScreen({ resultId, interviewType }: CompletionScreenProps) {
  const navigate = useNavigate();

  // interviewType을 한글로 매핑
  const interviewTypeMap: { [key: string]: string } = {
    'behavioral': '인성',
    'tech': '직무',
    'presentation': 'PT',
  };
  const koreanInterviewType = interviewTypeMap[interviewType] || interviewType;

  const handleNavigateToResult = () => {
    if (resultId) {
      navigate(`/results/${resultId}?type=${koreanInterviewType}&fromInterview=true`);
    } else {
      // resultId가 없는 경우에 대한 예외 처리
      navigate('/results');
    }
  };

  return (
    <div className="w-full h-screen bg-gray-900 text-white flex items-center justify-center p-8">
      <motion.div 
        className="text-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <PartyPopper className="w-24 h-24 mx-auto text-yellow-400 mb-6" />
        <h1 className="text-5xl font-extrabold mb-4">면접 완료!</h1>
        <p className="text-lg text-gray-400 mb-10 max-w-md mx-auto">
          수고하셨습니다. AI가 답변을 분석하고 있습니다. 잠시 후 결과 페이지에서 상세 리포트를 확인해보세요.
        </p>
        <Button onClick={handleNavigateToResult} size="lg" disabled={!resultId}>
          <BarChart3 className="mr-2" />
          {resultId ? '상세 결과 보기' : '결과 분석 중...'}
        </Button>
      </motion.div>
    </div>
  );
}