'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ResultActions from '@/pages/ResultDetail/components/ResultActions';
import ResultDetailSkeleton from '@/pages/ResultDetail/components/ResultDetailSkeleton';
import MainQuestionToggle from '@/pages/ResultDetail/components/MainQuestionToggle';
import IndividualFollowUpQuestion from '@/pages/ResultDetail/components/IndividualFollowUpQuestion';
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

  // 질문을 3개씩 그룹핑하여 본질문과 꼬리질문으로 분류
  const questionGroups = [];
  if (interviewData?.questions) {
    for (let i = 0; i < interviewData.questions.length; i += 3) {
      const mainQuestion = interviewData.questions[i];
      const followUpQuestions = interviewData.questions.slice(i + 1, i + 3);
      questionGroups.push({
        mainQuestion,
        followUpQuestions
      });
    }
  }
  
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

  // 캐러셀 네비게이션 함수들 (본질문 그룹 기준으로 수정)
  const goToPreviousQuestion = useCallback(() => {
    if (questionGroups && currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  }, [questionGroups, currentQuestionIndex]);

  const goToNextQuestion = useCallback(() => {
    if (questionGroups && currentQuestionIndex < questionGroups.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  }, [questionGroups, currentQuestionIndex]);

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
      if (questionGroups) {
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
        {questionGroups && questionGroups.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">질문별 상세 분석</h2>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {currentQuestionIndex + 1} / {questionGroups.length}
                </span>
              </div>
            </div>
            
            {/* 질문 네비게이션 인디케이터 */}
            <div className="flex justify-center space-x-3 mb-6">
              {questionGroups.map((group, index) => (
                <button
                  key={index}
                  onClick={() => goToQuestion(index)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    index === currentQuestionIndex 
                      ? 'bg-blue-600 text-white shadow-md scale-105' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800'
                  }`}
                  aria-label={`질문 ${group.mainQuestion.questionNumber}로 이동`}
                >
                  Q{group.mainQuestion.questionNumber}
                </button>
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
                disabled={currentQuestionIndex === questionGroups.length - 1}
                className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-12 z-10 bg-white rounded-full shadow-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                aria-label="다음 질문"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              {/* 현재 슬라이드의 모든 토글 */}
              <div className="space-y-4">
                {questionGroups[currentQuestionIndex] && (
                  <>
                    {/* 본질문 토글 (처음에 열려있음) */}
                    <MainQuestionToggle
                      question={questionGroups[currentQuestionIndex].mainQuestion}
                      isInitiallyOpen={true}
                      videoStates={videoStates}
                      onVideoTimeUpdate={handleVideoTimeUpdate}
                      onVideoPlay={handleVideoPlay}
                      onVideoPause={handleVideoPause}
                      onTimelineClick={handleTimelineClick}
                      calculateEmotionFrequency={calculateEmotionFrequency}
                      animateEmotions={animateEmotions}
                    />
                    
                    {/* 꼬리질문 토글들 */}
                    {questionGroups[currentQuestionIndex].followUpQuestions.map((followUpQuestion, index) => (
                      <IndividualFollowUpQuestion
                        key={followUpQuestion.questionNumber}
                        question={followUpQuestion}
                        videoStates={videoStates}
                        onVideoTimeUpdate={handleVideoTimeUpdate}
                        onVideoPlay={handleVideoPlay}
                        onVideoPause={handleVideoPause}
                        onTimelineClick={handleTimelineClick}
                        calculateEmotionFrequency={calculateEmotionFrequency}
                        animateEmotions={animateEmotions}
                      />
                    ))}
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
