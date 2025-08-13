import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, RotateCcw } from 'lucide-react';
import Button from '@/shared/components/Button';
import Callout from '@/shared/components/Callout';
import VideoSubtitle from '@/shared/components/VideoSubtitle';
import { getFeedbackAPI } from '@/shared/api/results';

// 피드백 응답 타입 정의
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
    question?: string;
    title?: string;
    situation?: string;
  };
}

interface SetFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  setIndex: number;
  answerAttemptIds: string[];
  onNextSet: () => void;
  onRetrySet: () => void;
  isLastSet: boolean;
}

export default function SetFeedbackModal({ 
  isOpen, 
  onClose, 
  setIndex, 
  answerAttemptIds, 
  onNextSet,
  onRetrySet,
  isLastSet 
}: SetFeedbackModalProps) {
  const [currentFeedbackIndex, setCurrentFeedbackIndex] = useState(0);
  
  // 현재 피드백 데이터 로드
  const currentAnswerAttemptId = answerAttemptIds[currentFeedbackIndex];
  
  const { 
    data: feedbackData, 
    isLoading, 
    isError 
  } = useQuery({
    queryKey: ['setFeedback', currentAnswerAttemptId],
    queryFn: async () => {
      if (!currentAnswerAttemptId) return null;
      console.log(`🔍 세트 ${setIndex} 피드백 로드:`, currentAnswerAttemptId);
      const response = await getFeedbackAPI(currentAnswerAttemptId);
      return response as unknown as FeedbackResponse;
    },
    enabled: !!currentAnswerAttemptId && isOpen,
  });

  const questionTitles = ['주질문', '꼬리질문 1', '꼬리질문 2'];

  const handleNext = () => {
    if (currentFeedbackIndex < answerAttemptIds.length - 1) {
      setCurrentFeedbackIndex(currentFeedbackIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentFeedbackIndex > 0) {
      setCurrentFeedbackIndex(currentFeedbackIndex - 1);
    }
  };

  const handleRetrySet = () => {
    console.log(`🔄 세트 ${setIndex + 1} 리트라이 요청`);
    onRetrySet();
  };

  const handleContinue = () => {
    if (isLastSet) {
      // 마지막 세트면 면접 완료
      console.log('🎉 모든 세트 완료 - 면접 종료');
      onClose();
    } else {
      // 다음 세트로 진행
      console.log(`🚀 다음 세트로 진행: 세트 ${setIndex + 2}`);
      onNextSet();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  세트 {setIndex + 1} 피드백
                </h2>
                <p className="text-gray-600 mt-1">
                  {questionTitles[currentFeedbackIndex]} ({currentFeedbackIndex + 1}/3)
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* 컨텐츠 */}
            <div className="p-6">
              {isLoading && (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">피드백을 불러오는 중...</span>
                </div>
              )}

              {isError && (
                <div className="text-center py-12">
                  <p className="text-red-600">피드백을 불러오는데 실패했습니다.</p>
                </div>
              )}

              {feedbackData && (
                <div className="bg-white rounded-lg shadow-lg">
                  {/* 토글 헤더 */}
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {feedbackData.result.question || feedbackData.result.title || '질문'}
                    </h3>
                    {/* 평가의도 표시 (segment의 첫 번째 intent 사용) */}
                    {feedbackData.result.segment && feedbackData.result.segment[0]?.intent && (
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {feedbackData.result.segment[0].intent}
                      </p>
                    )}
                  </div>

                  {/* 토글 콘텐츠 */}
                  <div className="px-6 pb-6">
                    <div className="space-y-6 mt-6">
                      {/* PT 면접인 경우 상황 표시 */}
                      {feedbackData.result.feedbackType === 'PT' && feedbackData.result.situation && (
                        <Callout type="info" title="발표 상황">
                          <p>{feedbackData.result.situation}</p>
                        </Callout>
                      )}

                      {/* 비디오 */}
                      {feedbackData.result.videoPath && (
                        <div>
                          <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 영상</h4>
                          <video
                            controls
                            className="w-full max-w-2xl rounded-lg"
                            src={feedbackData.result.videoPath}
                          >
                            브라우저가 비디오를 지원하지 않습니다.
                          </video>
                        </div>
                      )}

                      {/* 전사 내용 */}
                      {feedbackData.result.transcript && (
                        <Callout type="transcript" title="답변 전사">
                          <p className="font-mono break-words whitespace-pre-wrap">
                            {feedbackData.result.transcript}
                          </p>
                        </Callout>
                      )}

                      {/* 표정 분석 */}
                      {feedbackData.result.expressions && feedbackData.result.expressions.length > 0 && (
                        <Callout type="expressions" title="표정 분석">
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {feedbackData.result.expressions.map((expression, index) => (
                              <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                                <span className="text-sm text-gray-600 font-medium">{expression.second}초</span>
                                <span className="text-gray-900 font-semibold">{expression.expression}</span>
                              </div>
                            ))}
                          </div>
                        </Callout>
                      )}

                      {/* 실시간 답변 분석 (자막 형태) */}
                      {feedbackData.result.segment && feedbackData.result.segment.length > 0 && (
                        <div className="bg-white border border-gray-200 shadow-sm rounded-lg p-6">
                          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2 animate-pulse"></span>
                            실시간 답변 분석
                          </h4>
                          <VideoSubtitle 
                            segments={feedbackData.result.segment}
                            currentTime={0}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 푸터 */}
            <div className="p-6 border-t bg-gray-50">
              {/* 질문 네비게이션 */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentFeedbackIndex === 0}
                    size="sm"
                  >
                    이전 질문
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleNext}
                    disabled={currentFeedbackIndex === answerAttemptIds.length - 1}
                    size="sm"
                  >
                    다음 질문
                  </Button>
                </div>

                <div className="text-sm text-gray-600">
                  {currentFeedbackIndex + 1} / {answerAttemptIds.length} 피드백
                </div>
              </div>

              {/* 세트 완료 후 액션 */}
              {currentFeedbackIndex === answerAttemptIds.length - 1 && (
                <div className="border-t pt-4">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      세트 {setIndex + 1} 완료
                    </h3>
                    <p className="text-gray-600">
                      {isLastSet 
                        ? '모든 질문이 완료되었습니다. 면접을 종료하거나 이 세트를 다시 시도할 수 있습니다.'
                        : '이 세트를 다시 시도하거나 다음 세트로 진행할 수 있습니다.'
                      }
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-center space-x-3">
                    <Button
                      variant="outline"
                      onClick={handleRetrySet}
                      className="flex items-center"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      세트 리트라이
                    </Button>
                    
                    <Button
                      onClick={handleContinue}
                      className="bg-blue-600 hover:bg-blue-700 flex items-center"
                    >
                      {isLastSet ? '면접 완료' : '다음 세트로'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* 닫기 버튼 (마지막 질문이 아닐 때만) */}
              {currentFeedbackIndex < answerAttemptIds.length - 1 && (
                <div className="flex justify-center pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={onClose}
                  >
                    나중에 보기
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
