import { useState } from 'react';
import EmotionTimelineGraph from './EmotionTimelineGraph';

interface Expression {
  second: number;
  expression: string;
}

interface Segment {
  start: number;
  end: number;
  text: string;
  intent: string;
}

interface Feedback {
  videoUrl?: string;
  intent?: string;
  expressions?: Expression[];
  transcript?: string;
  segments?: Segment[];
}

interface AnswerAttemptToggleProps {
  feedbacks: Feedback[];
  currentQuestionIndex: number;
  videoStates: {[key: string]: {time: number, playing: boolean}};
  onVideoTimeUpdate: (event: React.SyntheticEvent<HTMLVideoElement>, videoId: string) => void;
  onVideoPlay: (videoId: string) => void;
  onVideoPause: (videoId: string) => void;
  onTimelineClick: (event: React.MouseEvent<HTMLDivElement>, maxTime: number) => void;
  animateEmotions: boolean;
}

export default function AnswerAttemptToggle({
  feedbacks,
  currentQuestionIndex,
  videoStates,
  onVideoTimeUpdate,
  onVideoPlay,
  onVideoPause,
  onTimelineClick,
  animateEmotions
}: AnswerAttemptToggleProps) {
  const [selectedAttempt, setSelectedAttempt] = useState(0);

  if (feedbacks.length === 0) {
    return (
      <div className="bg-gray-50 p-4 rounded-lg text-center text-gray-500">
        답변 데이터가 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 답변 시도 탭 */}
      <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
        {feedbacks.map((_, attemptIndex) => (
          <button
            key={attemptIndex}
            onClick={() => setSelectedAttempt(attemptIndex)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              selectedAttempt === attemptIndex
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {attemptIndex + 1}회차
          </button>
        ))}
      </div>

      {/* 선택된 답변 시도 내용 */}
      <div className="space-y-6 pb-8">
        {(() => {
          const feedback = feedbacks[selectedAttempt];
          const videoId = `q${currentQuestionIndex}-f${selectedAttempt}`;
          const videoState = videoStates[videoId] || { time: 0, playing: false };

          return (
            <div className="space-y-6">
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
                        onTimeUpdate={(e) => onVideoTimeUpdate(e, videoId)}
                        onPlay={() => onVideoPlay(videoId)}
                        onPause={() => onVideoPause(videoId)}
                        onSeeked={(e) => onVideoTimeUpdate(e, videoId)}
                        onLoadedMetadata={(e) => {
                          console.log(`비디오 ${videoId} 메타데이터 로드됨:`, e.currentTarget.duration);
                        }}
                        onError={(e) => {
                          console.error(`비디오 ${videoId} 로드 오류:`, e);
                        }}
                      >
                        브라우저가 비디오를 지원하지 않습니다.
                      </video>
                      
                      {/* 비디오 하단 컨트롤 */}
                      {feedback.expressions && feedback.expressions.length > 0 && (
                        <div className="mt-3 bg-white p-3 rounded-lg shadow-sm">
                          <div className="text-xs text-gray-600 mb-2 flex justify-between items-center">
                            <span>표정 타임라인</span>
                            <span>{Math.floor(videoState.time)}s / {Math.max(...(feedback.expressions?.map(e => e.second) || [1]), 1)}s</span>
                          </div>
                          
                          {/* 재생 버튼과 진행 바 */}
                          <div className="flex items-center space-x-3">
                            {/* 재생/일시정지 버튼 */}
                            <button
                              onClick={() => {
                                const video = document.querySelector(`video[src="${feedback.videoUrl}"]`) as HTMLVideoElement;
                                if (video) {
                                  if (videoState.playing) {
                                    video.pause();
                                  } else {
                                    video.play();
                                  }
                                }
                              }}
                              className="flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors shadow-md"
                            >
                              {videoState.playing ? (
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                </svg>
                              )}
                            </button>
                            
                            {/* 단순한 진행 바 */}
                            <div 
                              className="flex-1 relative h-3 bg-gray-200 rounded-full cursor-pointer hover:bg-gray-300 transition-colors"
                              onClick={(e) => onTimelineClick(e, Math.max(...(feedback.expressions?.map(e => e.second) || [1]), 1))}
                            >
                            {/* 진행 바 */}
                            <div
                              className="absolute top-0 left-0 h-full bg-blue-500 rounded-full transition-all duration-100"
                              style={{
                                width: `${Math.min((videoState.time / Math.max(...(feedback.expressions?.map(e => e.second) || [1]), 1)) * 100, 100)}%`
                              }}
                            ></div>
                            
                            {/* 포인터 */}
                            <div
                              className="absolute top-1/2 transform -translate-y-1/2 w-5 h-5 bg-white border-2 border-blue-500 rounded-full shadow-lg transition-all duration-100 cursor-pointer hover:scale-110"
                              style={{
                                left: `${Math.min((videoState.time / Math.max(...(feedback.expressions?.map(e => e.second) || [1]), 1)) * 100, 100)}%`,
                                transform: 'translate(-50%, -50%)'
                              }}
                            ></div>
                          </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                
                {/* 오른쪽: 감정 타임라인 그래프 */}
                {feedback.expressions && feedback.expressions.length > 0 && (
                  <div>
                    <EmotionTimelineGraph
                      expressions={feedback.expressions}
                      currentTime={videoState.time}
                      isPlaying={videoState.playing}
                      animateEmotions={animateEmotions}
                      onTimeClick={(time) => {
                        // 비디오를 특정 시간으로 이동
                        const video = document.querySelector(`video[src="${feedback.videoUrl}"]`) as HTMLVideoElement;
                        if (video) {
                          video.currentTime = time;
                        }
                      }}
                    />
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
        })()}
      </div>
    </div>
  );
}