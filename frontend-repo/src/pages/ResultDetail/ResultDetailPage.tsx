'use client';

import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ResultActions from '@/pages/ResultDetail/components/ResultActions';
import ResultDetailSkeleton from '@/pages/ResultDetail/components/ResultDetailSkeleton';
import { getResultDetailAPI } from '@/shared/api/results';
import { useNavigate } from 'react-router-dom';
import type { UnifiedInterviewDetail } from '@/shared/types/result';

export default function ResultDetailPage() {
  const { id: interviewUuid } = useParams<{ id:string }>();
  const navigate = useNavigate();

  const { 
    data: currentResult, 
    isLoading, 
    isError,
    error 
  } = useQuery({
    queryKey: ['resultDetail', interviewUuid],
    queryFn: async () => {
      const response = await getResultDetailAPI(interviewUuid!);
      return (response as any)?.result || response;
    },
    enabled: !!interviewUuid,
  });

  if (isLoading) {
    return (
      <>
        <Header />
        <ResultDetailSkeleton />
        <Footer />
      </>
    );
  }

  if (isError) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-50">
        <p className="text-xl text-red-600">오류가 발생했습니다: {error.message}</p>
      </div>
    );
  }

  if (!currentResult) {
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

  const interviewData = currentResult as UnifiedInterviewDetail;
  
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

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">면접 결과 상세 분석</h1>
        <p className="text-gray-600 mb-8">AI가 분석한 상세 결과표입니다.</p>
        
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
          
          {/* PT 면접인 경우 추가 정보 */}
          {interviewData.interviewType === 'PT' && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="space-y-2">
                {interviewData.ptTitle && (
                  <div>
                    <p className="text-sm text-gray-600">PT 제목</p>
                    <p className="text-lg font-semibold">{interviewData.ptTitle}</p>
                  </div>
                )}
                {interviewData.ptSituation && (
                  <div>
                    <p className="text-sm text-gray-600">PT 상황</p>
                    <p className="text-gray-700">{interviewData.ptSituation}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* PT 피드백 (PT 면접인 경우) */}
        {interviewData.interviewType === 'PT' && interviewData.ptFeedBack && interviewData.ptFeedBack.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">PT 피드백</h2>
            {interviewData.ptFeedBack.map((feedback, index) => (
              <div key={index} className="space-y-4 pb-6 border-b border-gray-200 last:border-b-0 last:pb-0">
                {/* 동영상 */}
                {feedback.videoUrl && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">PT 발표 영상</h4>
                    <video 
                      src={feedback.videoUrl} 
                      controls 
                      className="w-full max-w-2xl rounded-lg"
                    >
                      브라우저가 비디오를 지원하지 않습니다.
                    </video>
                  </div>
                )}
                
                {/* 의도 */}
                {feedback.intent && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">평가 의도</h4>
                    <p className="text-gray-700 bg-blue-50 p-4 rounded-lg">{feedback.intent}</p>
                  </div>
                )}
                
                {/* 전사 내용 */}
                {feedback.transcript && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">발표 전사</h4>
                    <p className="text-gray-700 bg-gray-50 p-4 rounded-lg font-mono">{feedback.transcript}</p>
                  </div>
                )}
                
                {/* 표정 분석 */}
                {feedback.expressions && feedback.expressions.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">표정 분석</h4>
                    <div className="space-y-2">
                      {feedback.expressions.map((expression, expIndex) => (
                        <div key={expIndex} className="flex items-center justify-between bg-purple-50 p-3 rounded-lg">
                          <span className="text-sm text-gray-600">{expression.second}초</span>
                          <span className="text-purple-800 font-medium">{expression.expression}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* 세그먼트 분석 */}
                {feedback.segments && feedback.segments.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">발표 내용 분석</h4>
                    <div className="space-y-2">
                      {feedback.segments.map((segment, segmentIndex) => (
                        <div key={segmentIndex} className="border-l-4 border-green-500 pl-4 py-2">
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
            ))}
          </div>
        )}

        {/* 질문별 상세 분석 (인성/직무 면접인 경우) */}
        {interviewData.questions && interviewData.questions.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">질문별 상세 분석</h2>
            
            {interviewData.questions.map((question) => (
              <div key={question.questionNumber} className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  질문 {question.questionNumber}: {question.question}
                </h3>
                
                {question.feedback.map((feedback, feedbackIndex) => (
                  <div key={feedbackIndex} className="space-y-4 pb-6 border-b border-gray-200 last:border-b-0 last:pb-0">
                    {/* 동영상 */}
                    {feedback.videoUrl && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 영상</h4>
                        <video 
                          src={feedback.videoUrl} 
                          controls 
                          className="w-full max-w-2xl rounded-lg"
                        >
                          브라우저가 비디오를 지원하지 않습니다.
                        </video>
                      </div>
                    )}
                    
                    {/* 의도 */}
                    {feedback.intent && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">평가 의도</h4>
                        <p className="text-gray-700 bg-blue-50 p-4 rounded-lg">{feedback.intent}</p>
                      </div>
                    )}
                    
                    {/* 전사 내용 */}
                    {feedback.transcript && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 전사</h4>
                        <p className="text-gray-700 bg-gray-50 p-4 rounded-lg font-mono">{feedback.transcript}</p>
                      </div>
                    )}
                    
                    {/* 표정 분석 */}
                    {feedback.expressions && feedback.expressions.length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">표정 분석</h4>
                        <div className="space-y-2">
                          {feedback.expressions.map((expression, expIndex) => (
                            <div key={expIndex} className="flex items-center justify-between bg-purple-50 p-3 rounded-lg">
                              <span className="text-sm text-gray-600">{expression.second}초</span>
                              <span className="text-purple-800 font-medium">{expression.expression}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* 세그먼트 분석 */}
                    {feedback.segments && feedback.segments.length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">답변 분석</h4>
                        <div className="space-y-2">
                          {feedback.segments.map((segment, segmentIndex) => (
                            <div key={segmentIndex} className="border-l-4 border-blue-500 pl-4 py-2">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-sm text-gray-600">
                                  {Math.floor(segment.start)}초 - {Math.floor(segment.end)}초
                                </span>
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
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
                ))}
              </div>
            ))}
          </div>
        )}

        <ResultActions />
      </main>
      <Footer />
    </>
  );
}
