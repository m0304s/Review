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
import apiClient from '@/shared/api/client';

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
  const answerAttemptIds = attemptIdsParam && attemptIdsParam.trim() !== '' 
    ? attemptIdsParam.split(',').filter(id => id.trim() !== '') 
    : [];
  
  console.log('🔍 StepByStep - URL 파라미터 파싱:');
  console.log('  - attemptIdsParam:', attemptIdsParam);
  console.log('  - answerAttemptIds:', answerAttemptIds);
  console.log('  - answerAttemptIds.length:', answerAttemptIds.length);
  
  // 현재 단계에 해당하는 answerAttemptId
  const currentAnswerAttemptId = answerAttemptIds[currentStep] || null;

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
    setSearchParams(newParams);
  };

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
    console.log(`>>> [StepByStep] goToNextStep 호출 - 현재 단계: ${currentStep}`);
    console.log(`>>> [StepByStep] 세트 정보: 현재 세트=${currentSet}, 세트 마지막 질문=${isLastQuestionInSet}, 마지막 세트=${isLastSet}`);
    
    // 현재 세트의 마지막 질문이고, 아직 다음 세트가 있는 경우
    if (isLastQuestionInSet && !isLastSet) {
      try {
        console.log(`>>> [StepByStep] 세트 ${currentSet + 1} 완료 - 다음 세트 생성 중...`);
        await generateNextQuestionSet();
        console.log(`>>> [StepByStep] 세트 ${currentSet + 2} 생성 완료 - 다음 질문으로 이동`);
      } catch (error) {
        console.error('>>> [StepByStep] 다음 질문 세트 생성 실패:', error);
        alert('다음 질문 세트 생성에 실패했습니다. 다시 시도해주세요.');
        return;
      }
    }
    
    // 다음 단계로 이동 (기존 로직)
    if (currentStep < answerAttemptIds.length - 1) {
      updateSearchParams(currentStep + 1);
    } else if (!isAllQuestionsCompleted) {
      // answerAttemptIds가 아직 부족하지만 더 질문이 있는 경우
      console.log(`>>> [StepByStep] 다음 질문 대기 중... (현재: ${currentStep + 1}/${totalInterviewSets * 3})`);
      updateSearchParams(currentStep + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      updateSearchParams(currentStep - 1);
    }
  };

  // 재시도하기 (면접 페이지로 이동)
  const handleRetry = () => {
    navigate('/interview');
  };

  // 다음으로 넘어가기 (결과 목록으로 이동)
  const handleNext = () => {
    navigate('/results');
  };

  // count 파라미터 추출 (URL에서 가져오기)
  const countParam = searchParams.get('count');
  const totalInterviewSets = countParam ? parseInt(countParam) : 1;
  
  // 현재 세트 계산 (0부터 시작)
  const currentSet = Math.floor(currentStep / 3);
  const isLastQuestionInSet = (currentStep + 1) % 3 === 0; // 세트의 마지막 질문인지 확인
  const isLastSet = currentSet >= totalInterviewSets - 1; // 마지막 세트인지 확인
  
  // 모든 질문이 완료되었는지 확인
  const isAllQuestionsCompleted = currentStep + 1 >= totalInterviewSets * 3;

  // generateQuestions API 호출 함수
  const generateNextQuestionSet = async () => {
    if (!interviewUuid) return;
    
    try {
      console.log(`>>> [StepByStep] 다음 질문 세트 생성 요청 - 세트 ${currentSet + 2}/${totalInterviewSets}`);
      
      const response = await apiClient.post(
        '/api/interview/generateQuestions',
        { interviewUuid },
        { 
          withCredentials: true, 
          timeout: 60000, 
          headers: { 'Content-Type': 'application/json' } 
        }
      );
      
      console.log(`>>> [StepByStep] 다음 질문 세트 생성 완료:`, response.data);
      return response.data;
    } catch (error) {
      console.error('>>> [StepByStep] 질문 생성 실패:', error);
      throw error;
    }
  };

  // WebSocket에서 실시간 피드백 받기
  const handleRealtimeFeedback = async (answerAttemptId: string) => {
    try {
      console.log('🔄 실시간 피드백 요청:', answerAttemptId);
      const response = await getFeedbackAPI(answerAttemptId);
      const feedbackData = response as unknown as FeedbackResponse;
      
      // 피드백을 저장
      setAvailableFeedbacks(prev => ({
        ...prev,
        [answerAttemptId]: feedbackData
      }));

      console.log('✅ 피드백 저장 완료:', answerAttemptId);

      // 다음 단계의 피드백인지 확인
      const nextStepAttemptId = answerAttemptIds[currentStep + 1];
      if (answerAttemptId === nextStepAttemptId) {
        setNextFeedbackReady(true);
        console.log('✅ 다음 피드백 준비 완료!');
      }
    } catch (error) {
      console.error('❌ 실시간 피드백 로드 실패:', error);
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

  // 현재 단계 변경 시 다음 피드백 준비 상태 확인
  useEffect(() => {
    const nextStepAttemptId = answerAttemptIds[currentStep + 1];
    setNextFeedbackReady(!!nextStepAttemptId && !!availableFeedbacks[nextStepAttemptId]);
  }, [currentStep, answerAttemptIds, availableFeedbacks]);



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

  // answerAttemptIds가 비어있는 경우 특별 처리
  if (!interviewResult) {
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

  // answerAttemptIds가 비어있는 경우 알림 표시
  if (answerAttemptIds.length === 0) {
    return (
      <>
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">분석 결과가 아직 준비되지 않았습니다</h2>
              <p className="text-gray-600 mb-6">
                AI가 답변을 분석 중이거나 WebSocket 연결에 문제가 있을 수 있습니다.<br/>
                잠시 후 다시 시도해주세요.
              </p>
              <div className="flex justify-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => navigate(`/results/${interviewUuid}`)}
                >
                  기본 결과 페이지로 이동
                </Button>
                <Button
                  onClick={() => navigate('/results')}
                >
                  결과 목록으로 이동
                </Button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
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
            {currentStep < Math.min(answerAttemptIds.length - 1, 2) ? (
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
                      ? '다음 피드백 보기'
                      : '다음'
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
                <Button
                  onClick={handleNext}
                  className="flex items-center"
                >
                  {isAllQuestionsCompleted ? '목록으로 넘어가기' : '다음으로 넘어가기'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}