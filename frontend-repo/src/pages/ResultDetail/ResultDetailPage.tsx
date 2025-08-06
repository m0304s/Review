'use client';

import { useState, useEffect, useCallback } from 'react';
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
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [animateEmotions, setAnimateEmotions] = useState(false);
  const [videoStates, setVideoStates] = useState<{[key: string]: {time: number, playing: boolean}}>({});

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

  // 데이터가 없어도 기본값 설정 (Hook 실행 순서 유지를 위해)
  const interviewData = (currentResult as UnifiedInterviewDetail) || {
    questions: [],
    interviewType: 'JOB',
    enterpriseName: '',
    position: '',
    duration: '',
    questionCount: 0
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

  // 캐러셀 네비게이션 함수들
  const goToPreviousQuestion = useCallback(() => {
    if (interviewData?.questions && currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  }, [interviewData, currentQuestionIndex]);

  const goToNextQuestion = useCallback(() => {
    if (interviewData?.questions && currentQuestionIndex < interviewData.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  }, [interviewData, currentQuestionIndex]);

  const goToQuestion = useCallback((index: number) => {
    setCurrentQuestionIndex(index);
    // 모든 비디오 상태 초기화
    setVideoStates({});
  }, []);

  // 비디오 이벤트 핸들러들 (비디오별 분리)
  const handleVideoTimeUpdate = (event: React.SyntheticEvent<HTMLVideoElement>, videoId: string) => {
    const video = event.currentTarget;
    const newTime = video.currentTime;
    console.log(`비디오 ${videoId} 시간 업데이트:`, newTime);
    
    setVideoStates(prev => ({
      ...prev,
      [videoId]: { ...prev[videoId], time: newTime }
    }));
  };

  const handleVideoPlay = (videoId: string) => {
    console.log(`비디오 ${videoId} 재생 시작`);
    setVideoStates(prev => ({
      ...prev,
      [videoId]: { ...prev[videoId], playing: true }
    }));
  };

  const handleVideoPause = (videoId: string) => {
    console.log(`비디오 ${videoId} 일시정지`);
    setVideoStates(prev => ({
      ...prev,
      [videoId]: { ...prev[videoId], playing: false }
    }));
  };

  // 현재 재생 시점까지의 감정 빈도수 계산
  const calculateEmotionFrequency = useCallback((expressions: any[], currentTime: number) => {
    console.log('감정 빈도 계산:', { 
      expressionsLength: expressions.length, 
      currentTime,
      expressions: expressions // 전체 데이터 구조 확인
    });

    const emotionMap: { [key: string]: number } = {
      'angry': 0, 'disgust': 0, 'fear': 0, 'happy': 0, 
      'neutral': 0, 'sad': 0, 'surprise': 0
    };

    // 감정명 매핑 (한국어 -> 영어, 영어 -> 영어)
    const emotionTranslation: { [key: string]: string } = {
      // 한국어 -> 영어
      '화남': 'angry', 
      '혐오': 'disgust', 
      '두려움': 'fear', 
      '기쁨': 'happy',
      '중성': 'neutral', 
      '슬픔': 'sad', 
      '놀람': 'surprise', 
      '자신감': 'happy', 
      '긴장': 'fear',
      // 영어 -> 영어 (이미 영어인 경우)
      'angry': 'angry',
      'disgust': 'disgust',
      'fear': 'fear',
      'happy': 'happy',
      'neutral': 'neutral',
      'sad': 'sad',
      'surprise': 'surprise'
    };

    // 현재 시간까지의 모든 감정 데이터를 카운트
    let processedCount = 0;
    expressions.forEach((expression, index) => {
      // 디버깅은 처음 5개만
      if (index < 5) {
        console.log(`표현 ${index}:`, expression);
      }
      
      // 다양한 시간 필드 확인
      const timeValue = expression.second || expression.time || expression.timestamp;
      
      // 현재 시간까지의 모든 감정을 카운트
      // 감정은 해당 시간부터 다음 감정 시간까지 지속된다고 가정
      let shouldInclude = false;
      
      if (timeValue !== undefined && timeValue !== null) {
        // 기본 조건: 감정 시간이 현재 시간 이하
        shouldInclude = timeValue <= currentTime;
        
        // 특별 조건 1: 비디오 시작 시 첫 번째 감정 (0초부터 첫 감정까지)
        if (!shouldInclude && currentTime < timeValue && index === 0) {
          shouldInclude = true;
        }
        
        // 특별 조건 2: 현재 시간이 마지막 감정 시간에 근접하면 마지막 감정도 포함
        // 마지막 감정은 비디오 끝까지 지속된다고 가정
        const maxEmotionTime = Math.max(...expressions.map(e => e.second || e.time || e.timestamp || 0));
        if (!shouldInclude && currentTime >= timeValue - 1 && timeValue === maxEmotionTime) {
          shouldInclude = true;
          console.log(`마지막 감정 강제 포함: ${expression.expression} at ${timeValue}s (currentTime: ${currentTime})`);
        }
      }
      
      if (shouldInclude) {
        const koreanEmotion = expression.expression || expression.emotion;
        const englishEmotion = emotionTranslation[koreanEmotion];
        
        if (englishEmotion && emotionMap.hasOwnProperty(englishEmotion)) {
          emotionMap[englishEmotion]++;
          processedCount++;
          if (index < 3) { // 처음 3개만 로그
            console.log(`처리됨: ${koreanEmotion} -> ${englishEmotion} at ${timeValue}s (currentTime: ${currentTime})`);
          }
        } else {
          if (index < 3) {
            console.log('알 수 없는 감정:', koreanEmotion, expression);
          }
        }
      } else {
        if (index < 3) {
          console.log(`제외됨: ${expression.expression} at ${timeValue}s (currentTime: ${currentTime})`);
        }
      }
    });

    console.log('처리된 감정 개수:', processedCount, '감정맵:', emotionMap);

    // 빈도수 기준으로 정렬
    const sortedEmotions = Object.entries(emotionMap)
      .map(([emotion, count]) => ({
        emotion,
        count
      }))
      .sort((a, b) => b.count - a.count);

    console.log('정렬된 감정:', sortedEmotions);
    return sortedEmotions;
  }, []);

  // 타임라인 클릭으로 비디오 시간 이동
  const handleTimelineClick = (event: React.MouseEvent<HTMLDivElement>, maxTime: number) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickRatio = clickX / rect.width;
    const targetTime = clickRatio * maxTime;
    
    // 현재 활성화된 모든 비디오 요소를 찾아서 시간 설정
    const videos = document.querySelectorAll('video');
    videos.forEach(video => {
      if (video.currentTime !== undefined) {
        video.currentTime = targetTime;
      }
    });
    
    // 더 이상 전역 currentVideoTime은 사용하지 않음 - 각 비디오별 개별 관리
  };

  // 애니메이션 트리거
  useEffect(() => {
    setAnimateEmotions(false);
    const timer = setTimeout(() => {
      setAnimateEmotions(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentQuestionIndex]);

  // 비디오 상태 변경 감지
  useEffect(() => {
    console.log('비디오 상태 변경됨:', videoStates);
  }, [videoStates]);

  // 키보드 네비게이션
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (interviewData?.questions) {
        if (event.key === 'ArrowLeft') {
          goToPreviousQuestion();
        } else if (event.key === 'ArrowRight') {
          goToNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPreviousQuestion, goToNextQuestion]);

  // 조건부 렌더링을 Hook 실행 후에 처리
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
        <p className="text-xl text-red-600">오류가 발생했습니다: {(error as any)?.message}</p>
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
            {interviewData.ptFeedBack.map((feedback, index) => {
              const ptVideoId = `pt-${index}`;
              return (
                <div key={index} className="space-y-4 pb-6 border-b border-gray-200 last:border-b-0 last:pb-0">
                  {/* 동영상 */}
                  {feedback.videoUrl && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-2">PT 발표 영상</h4>
                      <video 
                        src={feedback.videoUrl} 
                        controls 
                        className="w-full max-w-2xl rounded-lg"
                        onTimeUpdate={(e) => handleVideoTimeUpdate(e, ptVideoId)}
                        onPlay={() => handleVideoPlay(ptVideoId)}
                        onPause={() => handleVideoPause(ptVideoId)}
                        onSeeked={(e) => handleVideoTimeUpdate(e, ptVideoId)}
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
            );
            })}
          </div>
        )}

        {/* 질문별 상세 분석 캐러셀 (인성/직무 면접인 경우) */}
        {interviewData.questions && interviewData.questions.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">질문별 상세 분석</h2>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {currentQuestionIndex + 1} / {interviewData.questions.length}
                </span>
              </div>
            </div>
            
            {/* 질문 네비게이션 인디케이터 */}
            <div className="flex justify-center space-x-2 mb-6">
              {interviewData.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToQuestion(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentQuestionIndex 
                      ? 'bg-blue-600' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`질문 ${index + 1}로 이동`}
                />
              ))}
            </div>
            
            {/* 캐러셀 컨테이너 */}
            <div className="relative">
              {/* 이전 버튼 */}
              <button
                onClick={goToPreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-12 z-10 bg-white rounded-full shadow-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                aria-label="이전 질문"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              {/* 다음 버튼 */}
              <button
                onClick={goToNextQuestion}
                disabled={currentQuestionIndex === interviewData.questions.length - 1}
                className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-12 z-10 bg-white rounded-full shadow-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                aria-label="다음 질문"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              {/* 현재 질문 표시 */}
              <div className="bg-white rounded-lg shadow-lg p-6 overflow-hidden">
                {interviewData.questions[currentQuestionIndex] && (
                  <>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                      질문 {interviewData.questions[currentQuestionIndex].questionNumber}: {interviewData.questions[currentQuestionIndex].question}
                    </h3>
                    
                    {interviewData.questions[currentQuestionIndex].feedback.map((feedback, feedbackIndex) => {
                      const videoId = `q${currentQuestionIndex}-f${feedbackIndex}`;
                      const videoState = videoStates[videoId] || { time: 0, playing: false };
                      
                      return (
                        <div key={feedbackIndex} className="space-y-6 pb-8 border-b border-gray-200 last:border-b-0 last:pb-0">
                          {/* 영상과 표정 분석을 나란히 배치 */}
                          {(feedback.videoUrl || (feedback.expressions && feedback.expressions.length > 0)) && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {/* 왼쪽: 동영상 */}
                              {feedback.videoUrl && (
                                <div>
                                  <h4 className="text-lg font-semibold text-gray-800 mb-3">답변 영상</h4>
                                  <video 
                                    src={feedback.videoUrl} 
                                    controls 
                                    className="w-full rounded-lg shadow-md"
                                    onTimeUpdate={(e) => handleVideoTimeUpdate(e, videoId)}
                                    onPlay={() => handleVideoPlay(videoId)}
                                    onPause={() => handleVideoPause(videoId)}
                                    onSeeked={(e) => handleVideoTimeUpdate(e, videoId)}
                                    onLoadedMetadata={(e) => {
                                      console.log(`비디오 ${videoId} 메타데이터 로드됨:`, e.currentTarget.duration);
                                    }}
                                    onError={(e) => {
                                      console.error(`비디오 ${videoId} 로드 오류:`, e);
                                    }}
                                  >
                                    브라우저가 비디오를 지원하지 않습니다.
                                  </video>
                                </div>
                              )}
                            
                            {/* 오른쪽: 표정 분석 그래프 */}
                            {feedback.expressions && feedback.expressions.length > 0 && (
                              <div>
                                <div className="flex items-center justify-between mb-3">
                                  <h4 className="text-lg font-semibold text-gray-800">표정 분석</h4>
                                  <div className="flex items-center space-x-2">
                                    <div className={`w-2 h-2 rounded-full ${videoState.playing ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></div>
                                    <span className="text-xs text-gray-600 font-mono">
                                      {Math.floor(videoState.time)}s / {feedback.expressions.length}개
                                    </span>
                                  </div>
                                </div>
                                
                                {/* 타임라인 시각화 */}
                                <div className="mb-4 bg-white p-3 rounded-lg shadow-sm">
                                  <div className="text-xs text-gray-600 mb-2 flex justify-between">
                                    <span>표정 타임라인 (클릭하여 이동)</span>
                                    <span>{Math.max(...feedback.expressions.map(e => e.second), 1)}초</span>
                                  </div>
                                  <div 
                                    className="relative h-8 bg-gray-100 rounded-full overflow-hidden cursor-pointer hover:bg-gray-200 transition-colors"
                                    onClick={(e) => handleTimelineClick(e, Math.max(...feedback.expressions.map(e => e.second), 1))}
                                  >
                                    {feedback.expressions.map((expression, expIndex) => (
                                      <div
                                        key={expIndex}
                                        className="absolute top-0 h-full opacity-70 hover:opacity-90 transition-all duration-200 cursor-pointer"
                                        style={{
                                          left: `${(expression.second / Math.max(...feedback.expressions.map(e => e.second), 1)) * 100}%`,
                                          width: '3px',
                                          backgroundColor: (() => {
                                            const colorMap: { [key: string]: string } = {
                                              '기쁨': '#f59e0b',
                                              '슬픔': '#3b82f6',
                                              '화남': '#ef4444',
                                              '놀람': '#f97316',
                                              '두려움': '#6b7280',
                                              '혐오': '#10b981',
                                              '중성': '#9ca3af',
                                              '자신감': '#8b5cf6',
                                              '긴장': '#ec4899',
                                            };
                                            return colorMap[expression.expression] || '#6366f1';
                                          })()
                                        }}
                                        title={`${expression.second}초: ${expression.expression}`}
                                      />
                                    ))}
                                    {/* 현재 재생 시점 인디케이터 */}
                                    <div
                                      className="absolute top-0 h-full w-1 bg-red-500 shadow-lg transition-all duration-100 pointer-events-none"
                                      style={{
                                        left: `${Math.min((videoState.time / Math.max(...feedback.expressions.map(e => e.second), 1)) * 100, 100)}%`,
                                        opacity: videoState.playing ? 1 : 0.7
                                      }}
                                    >
                                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-red-500"></div>
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-4 rounded-lg shadow-inner">
                                  <div className="h-80">
                                    {(() => {
                                      const emotionData = calculateEmotionFrequency(feedback.expressions, videoState.time);
                                      const maxCount = Math.max(...emotionData.map(e => e.count), 1);
                                      
                                      console.log(`렌더링 시점 [${videoId}]:`, { videoTime: videoState.time, maxCount, emotionData });
                                      
                                      // 감정별 색상과 한국어 이름 매핑
                                      const emotionConfig: { [key: string]: { color: string, korean: string, emoji: string } } = {
                                        'happy': { color: '#f59e0b', korean: '기쁨', emoji: '😊' },
                                        'sad': { color: '#3b82f6', korean: '슬픔', emoji: '😢' },
                                        'angry': { color: '#ef4444', korean: '화남', emoji: '😠' },
                                        'surprise': { color: '#f97316', korean: '놀람', emoji: '😲' },
                                        'fear': { color: '#6b7280', korean: '두려움', emoji: '😨' },
                                        'disgust': { color: '#10b981', korean: '혐오', emoji: '🤢' },
                                        'neutral': { color: '#9ca3af', korean: '중성', emoji: '😐' }
                                      };

                                      return (
                                        <div className="space-y-3">
                                          <div className="text-xs text-gray-600 mb-4 flex justify-between items-center">
                                            <span>실시간 감정 분석 {videoState.playing && '(재생 중)'}</span>
                                            <span>총 {feedback.expressions.filter(e => e.second <= videoState.time).length}개 감정</span>
                                          </div>
                                          
                                          <div className="relative" style={{ height: `${emotionData.length * 40}px` }}>
                                            {emotionData.map((emotion, index) => {
                                              const barWidth = emotion.count > 0 ? (emotion.count / maxCount) * 80 + 10 : 0;
                                              
                                              return (
                                                <div
                                                  key={emotion.emotion}
                                                  className="absolute left-0 flex items-center space-x-3 transition-all duration-700 ease-out w-full"
                                                  style={{
                                                    transform: `translateY(${index * 40}px)`,
                                                    opacity: animateEmotions ? 1 : 0,
                                                    transitionDelay: `${index * 50}ms`
                                                  }}
                                                >
                                                  {/* 순위 표시 */}
                                                  <div className="w-6 text-center">
                                                    <div className="text-xs font-bold text-gray-400">
                                                      {emotion.count > 0 ? `#${index + 1}` : '-'}
                                                    </div>
                                                  </div>
                                                  
                                                  {/* Y축: 감정 라벨 */}
                                                  <div className="w-16 flex flex-col items-end text-right">
                                                    <div className="text-lg">
                                                      {emotionConfig[emotion.emotion]?.emoji}
                                                    </div>
                                                    <div className="text-xs font-medium text-gray-600">
                                                      {emotionConfig[emotion.emotion]?.korean}
                                                    </div>
                                                  </div>
                                                  
                                                  {/* X축: 막대 그래프 */}
                                                  <div className="flex-1 relative">
                                                    <div className="h-8 bg-white rounded-full shadow-sm overflow-hidden">
                                                      <div
                                                        className="h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                                                        style={{
                                                          backgroundColor: emotionConfig[emotion.emotion]?.color,
                                                          width: `${barWidth}%`,
                                                          transform: `scaleX(${emotion.count > 0 ? 1 : 0})`,
                                                          transformOrigin: 'left center',
                                                          transitionDelay: `${index * 100}ms`
                                                        }}
                                                      >
                                                        {emotion.count > 0 && (
                                                          <span className="text-white text-xs font-bold">
                                                            {emotion.count}
                                                          </span>
                                                        )}
                                                      </div>
                                                      
                                                      {/* 성장 애니메이션 효과 */}
                                                      {videoState.playing && emotion.count > 0 && (
                                                        <div 
                                                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-transparent via-white to-transparent opacity-40 rounded-full animate-pulse"
                                                          style={{
                                                            width: '30px',
                                                            animation: `${barWidth > 30 ? 'pulse 1.5s infinite' : 'none'}`
                                                          }}
                                                        />
                                                      )}
                                                    </div>
                                                  </div>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                  
                                  {/* 범례 */}
                                  <div 
                                    className="mt-4 pt-3 border-t border-purple-200 transition-all duration-500"
                                    style={{
                                      opacity: animateEmotions ? 1 : 0,
                                      transform: animateEmotions ? 'translateY(0)' : 'translateY(20px)',
                                      transitionDelay: '1s'
                                    }}
                                  >
                                    <div className="flex flex-wrap gap-3 text-xs">
                                      {Array.from(new Set(feedback.expressions.map(e => e.expression))).map((emotion, legendIndex) => (
                                        <div 
                                          key={emotion} 
                                          className="flex items-center space-x-2 bg-white px-3 py-1 rounded-full shadow-sm border border-purple-100 transition-all duration-300 hover:shadow-md hover:scale-105"
                                          style={{
                                            opacity: animateEmotions ? 1 : 0,
                                            transform: animateEmotions ? 'scale(1)' : 'scale(0.8)',
                                            transitionDelay: `${1200 + legendIndex * 100}ms`
                                          }}
                                        >
                                          <div 
                                            className="w-3 h-3 rounded-full shadow-sm"
                                            style={{
                                              backgroundColor: (() => {
                                                const colorMap: { [key: string]: string } = {
                                                  '기쁨': '#f59e0b',
                                                  '슬픔': '#3b82f6',
                                                  '화남': '#ef4444',
                                                  '놀람': '#f97316',
                                                  '두려움': '#6b7280',
                                                  '혐오': '#10b981',
                                                  '중성': '#9ca3af',
                                                  '자신감': '#8b5cf6',
                                                  '긴장': '#ec4899',
                                                };
                                                return colorMap[emotion] || '#6366f1';
                                              })()
                                            }}
                                          ></div>
                                          <span className="text-gray-700 font-medium">{emotion}</span>
                                          <span className="text-gray-500 text-xs">
                                            {feedback.expressions.filter(e => e.expression === emotion).length}회
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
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
                    );
                  })}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        <ResultActions />
      </main>
      <Footer />
    </>
  );
}
