import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Button from '@/shared/components/Button';
import Header from '@/shared/layout/Header';
import { motion } from 'framer-motion';
import { PartyPopper, BarChart3 } from 'lucide-react';
import { useWebSocketStore } from '@/shared/store/websocketStore';
import { useState, useRef } from 'react';

interface CompletionScreenProps {
  resultId: string | null;
  interviewType: string;
  answerAttemptIds: string[]; // WebSocket으로 받은 answerAttemptId 배열
}

export default function CompletionScreen({ resultId, interviewType, answerAttemptIds }: CompletionScreenProps) {
  const navigate = useNavigate();
  const { interviewInProgress, totalQuestions, completedQuestions, connect, removeCallback } = useWebSocketStore();
  const [ptAttemptIds, setPtAttemptIds] = useState<string[]>([]);
  const navigatedRef = useRef(false);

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

  // PT: 웹소켓에서 분석완료 attemptId 수신 시 자동 이동
  useEffect(() => {
    if (interviewType !== 'presentation') {
      console.log('🔍 [PT] 면접 타입이 presentation이 아님:', interviewType);
      return;
    }
    
    console.log('🔍 [PT] PT 면접 WebSocket 핸들러 등록 중...');
    const handleRealtime = (attemptId: string) => {
      console.log('🎯 [PT] WebSocket에서 attemptId 수신:', attemptId);
      console.log('🎯 [PT] attemptId 타입:', typeof attemptId);
      console.log('🎯 [PT] attemptId 길이:', attemptId?.length);
      console.log('🎯 [PT] attemptId 원본값:', JSON.stringify(attemptId));
      
      if (!attemptId) {
        console.warn('⚠️ [PT] attemptId가 비어있음');
        return;
      }
      
      console.log('📞 [PT] setPtAttemptIds 함수 호출 시작');
      setPtAttemptIds(prev => {
        console.log('🔄 [PT] 기존 ptAttemptIds:', prev);
        console.log('🔄 [PT] 기존 ptAttemptIds 길이:', prev.length);
        const isAlreadyIncluded = prev.includes(attemptId);
        console.log('🔄 [PT] 이미 포함됨?', isAlreadyIncluded);
        
        if (isAlreadyIncluded) {
          console.log('🔄 [PT] 이미 포함된 attemptId이므로 변경 없음');
          return prev;
        }
        
        const newIds = [...prev, attemptId];
        console.log('🔄 [PT] 업데이트된 ptAttemptIds:', newIds);
        console.log('🔄 [PT] 업데이트된 ptAttemptIds 길이:', newIds.length);
        return newIds;
      });
      console.log('📞 [PT] setPtAttemptIds 함수 호출 완료');
    };
    
    console.log('🔌 [PT] WebSocket 연결 시작...');
    connect(handleRealtime);
    
    return () => {
      console.log('🔌 [PT] WebSocket 콜백 제거');
      removeCallback(handleRealtime);
    };
  }, [interviewType, connect, removeCallback]);

  // PT attemptIds 상태 변화 감지
  useEffect(() => {
    console.log('🔄 [PT] ptAttemptIds 상태 변화 감지:', ptAttemptIds);
    console.log('🔄 [PT] ptAttemptIds 길이:', ptAttemptIds.length);
    if (ptAttemptIds.length > 0) {
      console.log('🎉 [PT] ptAttemptIds에 데이터가 추가됨! 자동 이동 조건 확인...');
    }
  }, [ptAttemptIds]);

  useEffect(() => {
    if (interviewType !== 'presentation') return;
    if (!resultId) return;
    if (ptAttemptIds.length === 0) return;
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    // WS에서 받은 첫 attempt UUID (형식: ptUuid~attemptNumber)
    const attemptUuid = ptAttemptIds[0];
    // attemptNumber는 웹소켓의 attemptUuid에서 추출
    const attemptNumber = (() => {
      if (typeof attemptUuid === 'string' && attemptUuid.includes('~')) {
        const part = attemptUuid.split('~')[1];
        const n = parseInt(part, 10);
        return Number.isNaN(n) ? 1 : n + 1; // 빈 접미사: 1회, '~1': 2회
      }
      return 1;
    })();
    // 총 세트 수(sessionStorage 저장) 전달
    let totalSets = 0;
    try {
      const raw = sessionStorage.getItem(`REVIEW_SESSION_${resultId}`);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved?.totalInterviewSets === 'number' && saved.totalInterviewSets > 0) {
          totalSets = saved.totalInterviewSets;
        }
      }
    } catch {}
    // 현재 세트 인덱스(세션 저장), 기본 1
    let currentSet = 1;
    try {
      const v = sessionStorage.getItem(`REVIEW_PT_SET_INDEX_${resultId}`);
      const n = v ? parseInt(v, 10) : 1;
      currentSet = Number.isNaN(n) ? 1 : n;
    } catch {}

    // PT 면접도 StepByStepFeedbackPage로 이동하도록 수정
    const targetUrl = `/results/${resultId}/feedback?step=0&ptUuid=${attemptUuid}&attemptUuid=${attemptUuid}&attempt=${attemptNumber}`;
    if (totalSets > 0) {
      navigate(`${targetUrl}&count=${totalSets}&set=${currentSet}`);
    } else {
      navigate(targetUrl);
    }
  }, [interviewType, resultId, ptAttemptIds, navigate]);

  const interviewTypeMap: Record<string, string> = {
    behavioral: '인성',
    tech: '직무', 
    presentation: 'PT',
    TENACITY: '인성',
    JOB: '직무',
    PT: 'PT',
  };
  const koreanInterviewType = interviewTypeMap[interviewType] || interviewType;

  const handleNavigateToResult = () => {
    console.log('🔍 CompletionScreen - 라우팅 디버그 정보:');
    console.log('  - resultId:', resultId);
    console.log('  - answerAttemptIds:', answerAttemptIds);
    console.log('  - answerAttemptIds.length:', answerAttemptIds?.length);
    
    const mergedIds = interviewType === 'presentation' && ptAttemptIds.length > 0 ? ptAttemptIds : answerAttemptIds;
    if (resultId && mergedIds && mergedIds.length > 0) {
      // answerAttemptIds를 URL 파라미터로 전달
      const attemptIdsParam = mergedIds.join(',');
      if (interviewType === 'presentation') {
        const attemptUuid = mergedIds[0];
        const attemptNumber = (() => {
          if (typeof attemptUuid === 'string' && attemptUuid.includes('~')) {
            const part = attemptUuid.split('~')[1];
            const n = parseInt(part, 10);
            return Number.isNaN(n) ? 1 : n + 1; // 빈 접미사: 1회, '~1': 2회
          }
          return 1;
        })();
        let totalSets = 0;
        try {
          const raw = sessionStorage.getItem(`REVIEW_SESSION_${resultId}`);
          if (raw) {
            const saved = JSON.parse(raw);
            if (typeof saved?.totalInterviewSets === 'number' && saved.totalInterviewSets > 0) {
              totalSets = saved.totalInterviewSets;
            }
          }
        } catch {}
        // 현재 세트 인덱스(세션 저장), 기본 1
        let currentSet = 1;
        try {
          const v = sessionStorage.getItem(`REVIEW_PT_SET_INDEX_${resultId}`);
          const n = v ? parseInt(v, 10) : 1;
          currentSet = Number.isNaN(n) ? 1 : n;
        } catch {}

        // PT 면접도 StepByStepFeedbackPage로 이동하도록 수정
        const targetUrl = `/results/${resultId}/feedback?step=0&ptUuid=${attemptUuid}&attemptUuid=${attemptUuid}&attempt=${attemptNumber}`;
        if (totalSets > 0) {
          navigate(`${targetUrl}&count=${totalSets}&set=${currentSet}`);
        } else {
          navigate(targetUrl);
        }
      } else {
        // 질문 세트 수는 세션에서 저장한 totalInterviewSets를 우선 사용 (없으면 추정)
        let totalSets = 0;
        try {
          const storageKey = `REVIEW_SESSION_${resultId}`;
          const raw = sessionStorage.getItem(storageKey);
          if (raw) {
            const saved = JSON.parse(raw);
            if (typeof saved?.totalInterviewSets === 'number' && saved.totalInterviewSets > 0) {
              totalSets = saved.totalInterviewSets;
            }
          }
        } catch (e) {}
        const setCount = totalSets > 0 ? totalSets : Math.ceil(answerAttemptIds.length / 3);
        
        // PT 면접인 경우 pt 관련 파라미터 추가
        if (interviewType === 'presentation' && mergedIds.length > 0) {
          const attemptUuid = mergedIds[0];
          const targetUrl = `/results/${resultId}/feedback?step=0&attemptIds=${attemptIdsParam}&count=${setCount}&ptUuid=${attemptUuid}&attemptUuid=${attemptUuid}`;
          console.log('  → PT StepByStepFeedbackPage로 이동:', targetUrl);
          navigate(targetUrl);
        } else {
          const targetUrl = `/results/${resultId}/feedback?step=0&attemptIds=${attemptIdsParam}&count=${setCount}`;
          console.log('  → StepByStepFeedbackPage로 이동:', targetUrl);
          console.log('  → 질문 세트 수:', setCount, '총 질문 수:', answerAttemptIds.length);
          navigate(targetUrl);
        }
      }
    } else if (resultId) {
      console.log('  → 기본 결과 상세 페이지로 이동:', `/results/${resultId}`);
      navigate(`/results/${resultId}`);
    } else {
      console.log('  → 결과 목록으로 이동 (조건 불충족)');
      navigate('/results');
    }
  };

  const canNavigate = !!resultId && (
    interviewType === 'presentation' 
      ? ptAttemptIds.length > 0
      : (answerAttemptIds && answerAttemptIds.length > 0)
  );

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
              <Button 
                onClick={handleNavigateToResult} 
                size="lg" 
                disabled={!canNavigate}
              >
                <BarChart3 className="mr-2 h-5 w-5" />
                {!resultId
                  ? '결과 분석 중...'
                  : canNavigate
                    ? '상세 결과 보기'
                    : 'AI 피드백 분석 중...'}
              </Button>
              
              {/* 피드백 수집 상태 표시 (PT는 WS로 수신된 개수 사용) */}
              {resultId && (
                <div className="mt-4 text-sm text-gray-600">
                  {(() => {
                    const collectedCount = interviewType === 'presentation' ? ptAttemptIds.length : (answerAttemptIds?.length || 0);
                    return (
                      <>
                        <p>AI 피드백 수집: {collectedCount}개 완료</p>
                        {collectedCount > 0 && (
                          <p className="text-green-600 mt-1">✅ 각 질문별 상세 피드백을 확인할 수 있습니다!</p>
                        )}
                      </>
                    );
                  })()}
                  {/* 기존 표시 유지 (조건부 메시지) */}
                  {((interviewType !== 'presentation' && (answerAttemptIds?.length || 0) > 0) || (interviewType === 'presentation' && ptAttemptIds.length > 0)) && (
                    <p className="text-green-600 mt-1">✅ 각 질문별 상세 피드백을 확인할 수 있습니다!</p>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
