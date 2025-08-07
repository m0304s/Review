import { useState, useCallback } from 'react';
import AnswerAttemptToggle from './AnswerAttemptToggle';

interface Question {
  questionNumber: number;
  question: string;
  feedback: Array<{
    videoUrl?: string;
    intent?: string;
    expressions?: Array<{
      second: number;
      expression: string;
    }>;
    transcript?: string;
    segments?: Array<{
      start: number;
      end: number;
      text: string;
      intent: string;
    }>;
  }>;
}

interface IndividualFollowUpQuestionProps {
  question: Question;
  videoStates: {[key: string]: {time: number, playing: boolean}};
  onVideoTimeUpdate: (event: React.SyntheticEvent<HTMLVideoElement>, videoId: string) => void;
  onVideoPlay: (videoId: string) => void;
  onVideoPause: (videoId: string) => void;
  onTimelineClick: (event: React.MouseEvent<HTMLDivElement>, maxTime: number) => void;
  calculateEmotionFrequency: (expressions: any[], currentTime: number) => any[];
  animateEmotions: boolean;
}

export default function IndividualFollowUpQuestion({
  question,
  videoStates,
  onVideoTimeUpdate,
  onVideoPlay,
  onVideoPause,
  onTimelineClick,
  calculateEmotionFrequency,
  animateEmotions
}: IndividualFollowUpQuestionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* 토글 버튼 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors rounded-lg"
      >
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            질문 {question.questionNumber}: {question.question}
          </h3>
          <p className="text-sm text-gray-600">꼬리질문</p>
        </div>
        <svg 
          className={`w-6 h-6 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 토글 콘텐츠 */}
      {isOpen && (
        <div className="px-6 pb-6">
          {/* 답변 시도 토글 */}
          <AnswerAttemptToggle
            feedbacks={question.feedback}
            currentQuestionIndex={question.questionNumber} // 꼬리질문 번호를 사용
            videoStates={videoStates}
            onVideoTimeUpdate={onVideoTimeUpdate}
            onVideoPlay={onVideoPlay}
            onVideoPause={onVideoPause}
            onTimelineClick={onTimelineClick}
            calculateEmotionFrequency={calculateEmotionFrequency}
            animateEmotions={animateEmotions}
          />
        </div>
      )}
    </div>
  );
}