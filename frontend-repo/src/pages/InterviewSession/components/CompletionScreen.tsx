import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Button from '@/shared/components/Button';
import Header from '@/shared/layout/Header';
import { motion } from 'framer-motion';
import { PartyPopper, BarChart3 } from 'lucide-react';
import { useWebSocketStore } from '@/shared/store/websocketStore';

interface CompletionScreenProps {
  resultId: string | null;
  interviewType: string;
  answerAttemptIds: string[]; // WebSocket으로 받은 answerAttemptId 배열
}

export default function CompletionScreen({ resultId, interviewType, answerAttemptIds }: CompletionScreenProps) {
  const navigate = useNavigate();
  const { interviewInProgress, totalQuestions, completedQuestions } = useWebSocketStore();

  // 디버그: 프롭스 확인
  console.log('🔍 CompletionScreen 렌더링 - 받은 props:');
  console.log('  - resultId:', resultId);
  console.log('  - interviewType:', interviewType);
  console.log('  - answerAttemptIds:', answerAttemptIds);
  console.log('🔍 WebSocket 상태:', { interviewInProgress, totalQuestions, completedQuestions });

  // WebSocket 연결 상태 모니터링
  useEffect(() => {
    console.log('🔌 CompletionScreen - WebSocket 상태 변경:');
    console.log('  - 면접 진행 중:', interviewInProgress);
    console.log('  - 완료된 질문:', completedQuestions, '/', totalQuestions);
    console.log('  - 수집된 answerAttemptIds:', answerAttemptIds.length);
    
    // 모든 질문이 완료되고 면접이 종료되면 알림
    if (!interviewInProgress && completedQuestions >= totalQuestions && totalQuestions > 0) {
      console.log('🎉 모든 질문 분석 완료! StepByStep 페이지로 이동 가능');
      console.log('🎯 최종 answerAttemptIds 수집:', answerAttemptIds.length);
    }
  }, [interviewInProgress, completedQuestions, totalQuestions, answerAttemptIds.length]);

  const interviewTypeMap: Record<string, string> = {
    behavioral: '인성',
    tech: '직무',
    presentation: 'PT',
  };
  const koreanInterviewType = interviewTypeMap[interviewType] || interviewType;

  const handleNavigateToResult = () => {
    console.log('🔍 CompletionScreen - 라우팅 디버그 정보:');
    console.log('  - resultId:', resultId);
    console.log('  - answerAttemptIds:', answerAttemptIds);
    console.log('  - answerAttemptIds.length:', answerAttemptIds?.length);
    console.log('  - WebSocket 상태:', { interviewInProgress, totalQuestions, completedQuestions });
    
    // ✅ 임시 해결책: answerAttemptIds가 비어있어도 StepByStep 페이지로 이동
    if (resultId) {
      if (answerAttemptIds && answerAttemptIds.length > 0) {
        // answerAttemptIds가 있는 경우
        const attemptIdsParam = answerAttemptIds.join(',');
        const targetUrl = `/results/${resultId}/feedback?step=0&attemptIds=${attemptIdsParam}`;
        console.log('  → StepByStepFeedbackPage로 이동 (with attemptIds):', targetUrl);
        navigate(targetUrl);
      } else {
        // answerAttemptIds가 없는 경우에도 StepByStep 페이지로 이동 (빈 파라미터)
        const targetUrl = `/results/${resultId}/feedback?step=0&attemptIds=`;
        console.log('  → StepByStepFeedbackPage로 이동 (without attemptIds):', targetUrl);
        console.warn('⚠️ answerAttemptIds가 비어있습니다. WebSocket 연결이나 AI 분석을 확인하세요.');
        navigate(targetUrl);
      }
    } else {
      console.log('  → 결과 목록으로 이동 (resultId 없음)');
      navigate('/results');
    }
  };

  return (
    <div className="min-h-screen w-full animated-gradient-bg">
      <Header />
      {/* ✅ 세로/가로 모두 중앙 + 넉넉한 공간 */}
      <main className="px-4 py-16 md:py-24 min-h-[75vh] flex items-center justify-center">
        <div className="w-full max-w-5xl md:max-w-6xl mx-auto">
          <div className="relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20">
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              /* ✅ 카드 상하 패딩 크게 */
              className="bg-white/60 backdrop-blur-xl rounded-xl py-16 px-8 md:py-20 md:px-14 text-center"
            >
              {/* 유형 배지 */}
              <div className="inline-flex items-center px-4 py-2 rounded-full text-base font-medium bg-blue-50 text-blue-700 border border-blue-200 mb-10">
                {koreanInterviewType} 질문 답변 완료
              </div>

              {/* 아이콘 */}
              <PartyPopper className="w-20 h-20 md:w-24 md:h-24 mx-auto text-yellow-500 mb-10" />

              {/* 타이틀 */}
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
                수고하셨습니다!
              </h1>

              {/* 설명 */}
              <p className="text-lg md:text-xl text-gray-600 mb-14 max-w-3xl mx-auto leading-relaxed">
                AI가 답변을 분석 중입니다. 잠시 후{' '}
                <span className="font-semibold">결과 리포트</span>에서 핵심 강점과 개선 포인트,
                답변 별 피드백을 확인하실 수 있어요.
              </p>

              {/* 버튼 */}
              <Button onClick={handleNavigateToResult} size="lg" disabled={!resultId}>
                <BarChart3 className="mr-2 h-5 w-5" />
                {resultId ? '상세 결과 보기' : '결과 분석 중...'}
              </Button>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
