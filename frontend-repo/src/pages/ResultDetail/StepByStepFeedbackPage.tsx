import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ResultDetailSkeleton from '@/pages/ResultDetail/components/ResultDetailSkeleton';
import { getResultDetailAPI, getFeedbackAPI } from '@/shared/api/results';
import { useWebSocketStore } from '@/shared/store/websocketStore';
import type { UnifiedInterviewDetail } from '@/shared/types/result';
import Button from '@/shared/components/Button';
import { ChevronLeft, ChevronRight, RotateCcw, ArrowRight } from 'lucide-react';

// task.md의 API 응답 타입 정의
interface FeedbackResponse {
  status: number;
  message: string;
  result: {
    feedbackType: 'PT' | 'NORMAL';
    videoPath: string;
    segment: Array<{
      start: number;
      end: number;
      text: string;
      intent: string;
    }>;
    transcript: string;
    expressions: Array<{
      second: number;
      expression: string;
    }>;
    question?: string; // 인성/직무 면접에만 있음
    title?: string; // PT 면접에만 있음
    situation?: string; // PT 면접에만 있음
    whiteboard?: string; // PT 면접에만 있음
  };
}

export default function StepByStepFeedbackPage() {
  const { id: interviewUuid } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStep = parseInt(searchParams.get('step') || '0');
  
  // 실시간 피드백 관리
  const [availableFeedbacks, setAvailableFeedbacks] = useState<{[key: string]: FeedbackResponse}>({});
  const [nextFeedbackReady, setNextFeedbackReady] = useState(false);
  const { connect: connectWebSocket, removeCallback } = useWebSocketStore();
  
  
  // URL 파라미터에서 answerAttemptIds 배열 파싱
  const attemptIdsParam = searchParams.get('attemptIds');
  const answerAttemptIds = attemptIdsParam ? attemptIdsParam.split(',') : [];

  // 면접 기본 정보 로드
  const { 
    data: interviewResult, 
    isLoading: isInterviewLoading, 
    isError: isInterviewError,
    error: interviewError 
  } = useQuery({
    queryKey: ['resultDetail', interviewUuid],
    queryFn: async () => {
      const response = await getResultDetailAPI(interviewUuid!);
      return (response as { result?: UnifiedInterviewDetail })?.result || response;
    },
    enabled: !!interviewUuid,
  });

  const interviewData = (interviewResult as UnifiedInterviewDetail) || {
    questions: [],
    interviewType: 'JOB',
    enterpriseName: '',
    position: '',
    duration: '',
    questionCount: 0
  };

  // answerAttemptIds와 URL 파라미터 동기화를 위한 네비게이션 함수들 수정
  const updateSearchParams = (newStep: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('step', newStep.toString());
    
    // 동적으로 확장된 attemptIds를 URL에 반영
    if (dynamicAnswerAttemptIds.length > 0) {
      const updatedAttemptIds = dynamicAnswerAttemptIds.filter(id => id.trim() !== '').join(',');
      newParams.set('attemptIds', updatedAttemptIds);
      console.log(`🔗 [피드백페이지] URL 업데이트: step=${newStep}, attemptIds=${updatedAttemptIds}`);
    }
    // setIndex와 count를 유지 (세트 인덱스/총 세트 수 보존)
    const existingSetIndex = searchParams.get('setIndex');
    if (existingSetIndex != null && existingSetIndex !== '') {
      newParams.set('setIndex', existingSetIndex);
    }
    const existingCount = searchParams.get('count');
    if (existingCount != null && existingCount !== '') {
      newParams.set('count', existingCount);
    }
    
    setSearchParams(newParams);
  };





  // 면접 타입에 따른 한글 변환
  const getInterviewTypeInKorean = (type: string) => {
    switch (type) {
      case 'TENACITY':
        return '인성';
      case 'JOB':
        return '직무';
      case 'PT':
        return 'PT';
      default:
        return type;
    }
  };

  // 단계별 제목
  const getStepTitle = (step: number) => {
    switch (step) {
      case 0:
        return '본질문';
      case 1:
        return '꼬리질문 1';
      case 2:
        return '꼬리질문 2';
      default:
        return '';
    }
  };

  // 네비게이션 함수들
  const goToNextStep = async () => {
    console.log(`🔀 [피드백페이지] goToNextStep 호출 - 현재 단계: ${getStepTitle(currentStep)}`);
    console.log(`🔀 [피드백페이지] 세트 정보: 현재 세트=${currentSet}, 세트 마지막 질문=${isLastQuestionInSet}, 마지막 세트=${isLastSet}`);
    console.log(`🔀 [피드백페이지] 버튼 상태: nextFeedbackReady=${nextFeedbackReady}, 다음 질문 가능=${currentStep < Math.min(answerAttemptIds.length - 1, 2)}`);
    
    // 세트 생성은 사용자가 '다음 질문 생성' 버튼을 눌렀을 때만 수행 (중복 방지)
    // 이곳에서는 호출하지 않음
    
    // 다음 단계로 이동 (동적 배열 기준)
    if (currentStep < dynamicAnswerAttemptIds.length - 1) {
      console.log(`🔀 [피드백페이지] 다음 단계로 이동: ${currentStep} → ${currentStep + 1}`);
      updateSearchParams(currentStep + 1);
    } else if (!isAllQuestionsCompleted && currentStep < 2) {
      // 동적 배열이 부족하지만 더 질문이 있는 경우 (최대 3개까지)
      console.log(`>>> [StepByStep] 다음 질문 대기 중... (현재: ${currentStep + 1}/${totalInterviewSets * 3})`);
      console.log(`>>> [StepByStep] 동적 배열 길이: ${dynamicAnswerAttemptIds.length}, 이동 시도: ${currentStep + 1}`);
      updateSearchParams(currentStep + 1);
    } else {
      console.log(`⚠️ [피드백페이지] 더 이상 이동할 수 없음: currentStep=${currentStep}, 동적배열길이=${dynamicAnswerAttemptIds.length}`);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      updateSearchParams(currentStep - 1);
    }
  };

  // 재시도하기: 현재 URL의 attemptIds, count, 면접 타입을 그대로 들고 세션으로 이동
  const handleRetry = () => {
    const typeParam = interviewData?.interviewType || 'general';
    const attemptIdsRaw = searchParams.get('attemptIds') || '';
    const countRaw = searchParams.get('count') || '';

    const params = new URLSearchParams();
    params.set('type', typeParam);
    if (interviewUuid) params.set('interviewUuid', interviewUuid);
    if (attemptIdsRaw) params.set('attemptIds', attemptIdsRaw);
    if (countRaw) params.set('count', countRaw);

    navigate(`/interview/session?${params.toString()}`);
  };

  // 다음으로 넘어가기 (결과 목록으로 이동)
  const handleNext = () => {
    navigate('/results');
  };

  // 총 세트 수 계산: 우선순위 (sessionStorage 저장값 > URL count > interviewData.questionCount/3 > 기본값 3)
  const countParam = searchParams.get('count');
  const urlSetCount = countParam ? parseInt(countParam) : 0;
  const questionCount = interviewData?.questionCount as number;

  // sessionStorage에서 사용자가 설정한 총 세트 수 복원 시도
  let savedTotalSets = 0;
  try {
    if (interviewUuid) {
      const storageKey = `REVIEW_SESSION_${interviewUuid}`;
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved?.totalInterviewSets === 'number' && saved.totalInterviewSets > 0) {
          savedTotalSets = saved.totalInterviewSets;
        }
      }
    }
  } catch (e) {
    console.warn('[피드백페이지] sessionStorage 읽기 실패:', e);
  }

  // URL count가 1로 고정되어 들어오는 문제를 회피하기 위해 questionCount/3을 우선 사용
  let totalInterviewSets: number;
  if (savedTotalSets > 0) {
    totalInterviewSets = savedTotalSets;
  } else if (questionCount && questionCount > 0) {
    totalInterviewSets = Math.ceil(questionCount / 3);
  } else if (urlSetCount > 0) {
    totalInterviewSets = urlSetCount;
  } else {
    totalInterviewSets = 3;
  }

  console.log('🔍 [피드백페이지] 세트 수 계산:', {
    urlSetCount,
    questionCount,
    savedTotalSets,
    totalInterviewSets,
    interviewData: interviewData?.questionCount
  });

  // 현재 세트 계산 (0부터 시작)
  const setIndexParam = searchParams.get('setIndex');
  const currentSet = (setIndexParam != null && setIndexParam !== '' && !Number.isNaN(parseInt(setIndexParam)))
    ? parseInt(setIndexParam)
    : (questionCount && questionCount > 0
        ? Math.max(0, Math.ceil(questionCount / 3) - 1)
        : Math.floor(currentStep / 3));
  const isLastQuestionInSet = (currentStep + 1) % 3 === 0; // 세트의 마지막 질문인지 확인
  const isLastSet = currentSet >= totalInterviewSets - 1; // 마지막 세트인지 확인
  
  // 모든 질문이 완료되었는지 확인
  const isAllQuestionsCompleted = currentStep + 1 >= totalInterviewSets * 3;
  
  console.log('🔍 [피드백페이지] 세트 상태:', {
    currentStep,
    currentSet,
    isLastQuestionInSet,
    isLastSet,
    isAllQuestionsCompleted,
    totalInterviewSets
  });

  // generateQuestions API는 세션 페이지에서 처리 (generateNext=1 전달)로 일원화

  // 세트가 남아있을 때 수동으로 다음 질문 세트 생성
  const handleGenerateNextSet = async () => {
    if (isGeneratingNextSet || isLastSet) return;
    try {
      setIsGeneratingNextSet(true);
      // 세션 페이지로 이동하여 다음 세트 생성 및 로드를 일괄 처리
      if (interviewUuid) {
        const params = new URLSearchParams();
        params.set('type', interviewData?.interviewType || 'JOB');
        params.set('interviewUuid', interviewUuid);
        params.set('count', String(totalInterviewSets));
        params.set('generateNext', '1');
        navigate(`/interview/session?${params.toString()}`);
      }
    } finally {
      setIsGeneratingNextSet(false);
    }
  };

  // answerAttemptIds 동적 확장을 위한 상태 (초기값만 설정, 이후 독립적으로 관리)
  const [dynamicAnswerAttemptIds, setDynamicAnswerAttemptIds] = useState<string[]>(() => {
    console.log('🔧 [피드백페이지] 초기 dynamicAnswerAttemptIds 설정:', answerAttemptIds);
    return answerAttemptIds;
  });
  // 다음 세트 생성 중 여부
  const [isGeneratingNextSet, setIsGeneratingNextSet] = useState(false);

  // 현재 단계에 해당하는 answerAttemptId (동적 배열 사용)
  const currentAnswerAttemptId = dynamicAnswerAttemptIds[currentStep] || null;

  // 현재 단계의 피드백 데이터 가져오기
  const currentFeedbackData = currentAnswerAttemptId ? availableFeedbacks[currentAnswerAttemptId] : null;
  
  // 현재 단계 피드백이 없으면 API로 로드
  const { 
    data: fallbackFeedbackData, 
    isLoading: isFeedbackLoading,
    isError: isFeedbackError,
    error: feedbackError
  } = useQuery({
    queryKey: ['feedback', currentAnswerAttemptId],
    queryFn: async () => {
      if (!currentAnswerAttemptId) return null;
      const response = await getFeedbackAPI(currentAnswerAttemptId);
      return response as unknown as FeedbackResponse;
    },
    enabled: !!currentAnswerAttemptId && !currentFeedbackData,
  });

  // 실시간으로 받은 데이터가 있으면 그것을 우선, 없으면 API로 로드한 데이터 사용
  const feedbackData = currentFeedbackData || fallbackFeedbackData;

  // 현재 단계 변경 시 다음 피드백 상태 재계산 (단계 변경시만)
  useEffect(() => {
    const nextStepAttemptId = dynamicAnswerAttemptIds[currentStep + 1];
    const isReady = !!nextStepAttemptId && !!availableFeedbacks[nextStepAttemptId];
    
    console.log(`🔄 [피드백페이지] 단계 변경: ${currentStep}, 다음 단계 준비됨: ${isReady}`);
    setNextFeedbackReady(isReady);
  }, [currentStep]); // currentStep 변경시만 실행

  // WebSocket에서 실시간 피드백 받기
  const handleRealtimeFeedback = async (answerAttemptId: string) => {
    try {
      console.log('🔄 [피드백페이지] 실시간 피드백 요청:', answerAttemptId);
      console.log('🔄 [피드백페이지] 현재 상태:', {
        currentStep,
        originalAnswerAttemptIds: answerAttemptIds,
        dynamicAnswerAttemptIds,
        nextStepAttemptId: dynamicAnswerAttemptIds[currentStep + 1],
        nextFeedbackReady
      });
      
      const response = await getFeedbackAPI(answerAttemptId);
      const feedbackData = response as unknown as FeedbackResponse;
      
      // 피드백을 저장
      setAvailableFeedbacks(prev => ({
        ...prev,
        [answerAttemptId]: feedbackData
      }));

      console.log('✅ [피드백페이지] 피드백 저장 완료:', answerAttemptId);

      // 새로운 answerAttemptId가 기존 배열에 없으면 추가 (중복 방지)
      setDynamicAnswerAttemptIds(prev => {
        if (!prev.includes(answerAttemptId)) {
          const newIds = [...prev, answerAttemptId];
          console.log('📝 [피드백페이지] answerAttemptIds 확장:', prev, '→', newIds);
          return newIds;
        }
        console.log('📝 [피드백페이지] answerAttemptId 이미 존재:', answerAttemptId);
        return prev;
      });

      // 피드백 저장 완료 후 다음 단계 버튼 상태 업데이트
      setTimeout(() => { // 상태 업데이트 후 체크하기 위해 약간 지연
        const updatedDynamicIds = dynamicAnswerAttemptIds.includes(answerAttemptId) 
          ? dynamicAnswerAttemptIds 
          : [...dynamicAnswerAttemptIds, answerAttemptId];
          
        const nextStepAttemptId = updatedDynamicIds[currentStep + 1];
        if (answerAttemptId === nextStepAttemptId) {
          console.log('🚀 [피드백페이지] 다음 피드백 준비 완료! 버튼 활성화');
          setNextFeedbackReady(true);
        }
        
        const feedbackStepIndex = updatedDynamicIds.indexOf(answerAttemptId);
        if (feedbackStepIndex !== -1) {
          console.log(`📊 [피드백페이지] ${getStepTitle(feedbackStepIndex)} 피드백 저장됨 (현재: ${getStepTitle(currentStep)})`);
        } else {
          console.log(`📊 [피드백페이지] 새로운 피드백 저장됨: ${answerAttemptId}`);
        }
      }, 10);
    } catch (error) {
      console.error('❌ [피드백페이지] 실시간 피드백 로드 실패:', error);
    }
  };

  // WebSocket 연결 및 실시간 피드백 수신 (전역 연결 활용)
  useEffect(() => {
    console.log('🔌 피드백 페이지 - WebSocket 연결 상태 확인:');
    console.log('  - answerAttemptIds.length:', answerAttemptIds.length);
    console.log('  - answerAttemptIds:', answerAttemptIds);
    
    if (answerAttemptIds.length > 0) {
      console.log('🔌 피드백 페이지 - 전역 WebSocket 연결 및 콜백 추가');
      // 이미 연결되어 있다면 콜백만 추가, 없다면 연결 후 콜백 추가
      connectWebSocket(handleRealtimeFeedback);
    } else {
      console.log('⚠️ 피드백 페이지 - answerAttemptIds가 비어있어 WebSocket 연결하지 않음');
    }

    // 컴포넌트 언마운트 시 콜백만 제거 (연결은 유지)
    return () => {
      console.log('🔌 피드백 페이지 - 콜백 제거 (연결 유지)');
      removeCallback(handleRealtimeFeedback);
    };
  }, [answerAttemptIds.length, connectWebSocket, removeCallback]);





  // 로딩 및 에러 처리
  if (isInterviewLoading || isFeedbackLoading) {
    return (
      <>
        <Header />
        <ResultDetailSkeleton />
        <Footer />
      </>
    );
  }

  if (isInterviewError || isFeedbackError) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-50">
        <p className="text-xl text-red-600">
          오류가 발생했습니다: {(interviewError as Error)?.message || (feedbackError as Error)?.message}
        </p>
      </div>
    );
  }

  if (!interviewResult || !feedbackData?.result) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
        <p className="text-xl text-gray-500 mb-4">해당 면접 결과를 찾을 수 없습니다.</p>
        <div className="flex space-x-3">
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => navigate('/results')}
          >
            결과 목록으로 이동
          </button>
          <button
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
            onClick={() => navigate('/')}
          >
            메인으로 이동
          </button>
        </div>
      </div>
    );
  }


  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">면접 결과 분석</h1>
          <p className="text-gray-600">단계별 상세 피드백을 확인하세요.</p>
        </div>

        {/* 진행 상황 표시기 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">진행 상황</h2>
            <span className="text-sm text-gray-600">
              {currentStep + 1} / {Math.min(answerAttemptIds.length, 3)}
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            {answerAttemptIds.slice(0, 3).map((_, step) => (
              <div key={step} className="flex items-center flex-1">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  step <= currentStep 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step + 1}
                </div>
                <div className="flex-1 ml-3">
                  <p className={`text-sm font-medium ${
                    step <= currentStep ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {getStepTitle(step)}
                  </p>
                </div>
                {step < Math.min(answerAttemptIds.length - 1, 2) && (
                  <div className={`w-full h-1 mx-4 rounded ${
                    step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 면접 기본 정보 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">회사명</p>
              <p className="text-lg font-semibold">{interviewData.enterpriseName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">직책</p>
              <p className="text-lg font-semibold">{interviewData.position}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">면접 유형</p>
              <p className="text-lg font-semibold">{getInterviewTypeInKorean(interviewData.interviewType)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">소요 시간</p>
              <p className="text-lg font-semibold">{interviewData.duration}</p>
            </div>
          </div>
        </div>

        {/* 현재 단계의 질문 피드백 */}
        <div className="space-y-6 mb-8">
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">
              {getStepTitle(currentStep)}
              {!feedbackData && (
                <span className="ml-2 text-sm text-orange-600">(분석 중...)</span>
              )}
              {nextFeedbackReady && currentStep < Math.min(answerAttemptIds.length - 1, 2) && (
                <span className="ml-2 text-sm text-green-600">(다음 피드백 준비됨!)</span>
              )}
            </h3>
            <p className="text-blue-700">
              {currentStep === 0 && "면접의 본질문에 대한 분석 결과입니다."}
              {currentStep === 1 && "본질문에 이어진 첫 번째 꼬리질문 분석 결과입니다."}
              {currentStep === 2 && "두 번째 꼬리질문에 대한 최종 분석 결과입니다."}
            </p>
          </div>

          {/* 질문 표시 */}
          {feedbackData ? (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {feedbackData.result.question || feedbackData.result.title || '질문'}
              </h3>
            
              {/* PT 면접인 경우 상황 표시 */}
              {feedbackData.result.feedbackType === 'PT' && feedbackData.result.situation && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">발표 상황</h4>
                <p className="text-gray-700">{feedbackData.result.situation}</p>
              </div>
            )}

              {/* 동영상 */}
              {feedbackData.result.videoPath && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 영상</h4>
                <video 
                  src={feedbackData.result.videoPath} 
                  controls 
                  className="w-full max-w-2xl rounded-lg"
                >
                  브라우저가 비디오를 지원하지 않습니다.
                </video>
              </div>
            )}
            
              {/* 전사 내용 */}
              {feedbackData.result.transcript && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 전사</h4>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg font-mono">{feedbackData.result.transcript}</p>
              </div>
            )}
            
              {/* 표정 분석 */}
              {feedbackData.result.expressions && feedbackData.result.expressions.length > 0 && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">표정 분석</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {feedbackData.result.expressions.map((expression, index) => (
                    <div key={index} className="flex items-center justify-between bg-purple-50 p-3 rounded-lg">
                      <span className="text-sm text-gray-600">{expression.second}초</span>
                      <span className="text-purple-800 font-medium">{expression.expression}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
              {/* 세그먼트 분석 */}
              {feedbackData.result.segment && feedbackData.result.segment.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 내용 분석</h4>
                <div className="space-y-2">
                  {feedbackData.result.segment.map((segment, index) => (
                    <div key={index} className="border-l-4 border-green-500 pl-4 py-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-gray-600">
                          {Math.floor(segment.start)}초 - {Math.floor(segment.end)}초
                        </span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          {segment.intent}
                        </span>
                      </div>
                      <p className="text-gray-700">{segment.text}</p>
                    </div>
                  ))}
                </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">AI가 답변을 분석 중입니다...</p>
                <p className="text-sm text-gray-500 mt-2">잠시만 기다려주세요.</p>
              </div>
            </div>
          )}
        </div>

        {/* 네비게이션 버튼 */}
        <div className="flex justify-between items-center">
          {/* 이전 버튼 */}
          <Button
            variant="outline"
            onClick={goToPreviousStep}
            disabled={currentStep === 0}
            className="flex items-center"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            이전
          </Button>

          {/* 다음/완료 버튼 */}
          <div className="flex space-x-4">
            {(() => {
              const showNextButton = currentStep < 2;
              console.log(`🔘 [피드백페이지] 버튼 표시 로직: currentStep=${currentStep}, showNextButton=${showNextButton}, dynamicArrayLength=${dynamicAnswerAttemptIds.length}`);
              return showNextButton;
            })() ? (
              <div className="flex space-x-2">
                {/* 상황별 다음 버튼 */}
                <Button
                  variant={nextFeedbackReady ? "primary" : "outline"}
                  onClick={goToNextStep}
                  className={`flex items-center ${nextFeedbackReady ? 'bg-green-600 hover:bg-green-700' : ''}`}
                  disabled={isAllQuestionsCompleted}
                >
                  {isLastQuestionInSet && !isLastSet 
                    ? `다음 질문 세트 생성 (${currentSet + 2}/${totalInterviewSets})`
                    : nextFeedbackReady 
                      ? `🎯 ${getStepTitle(currentStep + 1)} 피드백 보기`
                      : `⏳ ${getStepTitle(currentStep + 1)} 분석 중...`
                  }
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={handleRetry}
                  className="flex items-center"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  재시도하기
                </Button>
                {(isLastSet || isAllQuestionsCompleted) ? (
                  <Button
                    onClick={handleNext}
                    className="flex items-center"
                  >
                    목록으로 이동
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleGenerateNextSet}
                    disabled={isGeneratingNextSet}
                    className="flex items-center"
                  >
                    {isGeneratingNextSet ? '생성 중...' : `다음 질문 생성 (${currentSet + 2}/${totalInterviewSets})`}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}