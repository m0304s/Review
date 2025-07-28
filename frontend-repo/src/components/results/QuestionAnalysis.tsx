import { useState } from 'react';
import EmotionGraph from './EmotionGraph';
import Card from '@/components/ui/Card';
import type {
  QuestionAnalysis as QuestionAnalysisType,
  FollowUpQuestion,
} from '@/types/result';

interface QuestionAnalysisProps {
  questionData: QuestionAnalysisType;
  mainIndex: number;
}

export default function QuestionAnalysis({
  questionData,
  mainIndex,
}: QuestionAnalysisProps) {
  const [isOpen, setIsOpen] = useState(mainIndex === 0);
  const [subIndex, setSubIndex] = useState(0);

  const displayedQuestion =
    subIndex === 0 || !questionData.followUpQuestions?.[subIndex - 1]
      ? questionData
      : questionData.followUpQuestions[subIndex - 1];

  const hasFollowUps =
    questionData.followUpQuestions && questionData.followUpQuestions.length > 0;
  const isLastSubQuestion =
    subIndex >= (questionData.followUpQuestions?.length || 0);
  const questionNumber =
    subIndex === 0 ? `${mainIndex + 1}` : `${mainIndex + 1}-${subIndex}`;

  const handleSubQuestionChange = (direction: 'next' | 'prev') => {
    if (direction === 'next' && !isLastSubQuestion) {
      setSubIndex((s) => s + 1);
    } else if (direction === 'prev' && subIndex > 0) {
      setSubIndex((s) => s - 1);
    }
  };

  return (
    <Card padding="none" className="overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 text-left hover:bg-gray-50 transition-colors cursor-pointer flex justify-between items-center"
      >
        <h3 className="text-md font-semibold text-gray-800">
          Q{mainIndex + 1}. {questionData.questionText}
        </h3>
        <div className="flex items-center">
          <span className="text-sm font-bold text-blue-600 mr-4">
            {questionData.score}점
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="p-4 border-t border-gray-200 relative group">
          {hasFollowUps && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubQuestionChange('prev');
                }}
                disabled={subIndex === 0}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/50 rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
              >
                &lt;
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubQuestionChange('next');
                }}
                disabled={isLastSubQuestion}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/50 rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
              >
                &gt;
              </button>
            </>
          )}

          <div key={subIndex} className="animate-fade-in">
            <div className="text-center pt-4 mb-4">
              <h4 className="text-xl font-bold text-gray-800">
                Q{questionNumber}. {displayedQuestion.questionText}
              </h4>
            </div>

            {/* --- PT 면접용 화이트보드 섹션 (조건부 렌더링) --- */}
            {displayedQuestion.whiteboardSnapshotUrl && (
              <div className="mb-8">
                <h5 className="text-lg font-semibold text-gray-900 mb-2 text-center">
                  화이트보드 기록
                </h5>
                <Card>
                  <img
                    src={displayedQuestion.whiteboardSnapshotUrl}
                    alt="Whiteboard Snapshot"
                    className="w-full h-auto object-contain rounded"
                  />
                </Card>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t">
              <div className="space-y-6">
                <Card padding="sm">
                  <h5 className="text-lg font-semibold text-gray-900 mb-2">
                    답변 영상
                  </h5>
                  <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                    <p>Video Placeholder</p>
                  </div>
                </Card>
                {questionData.emotionAnalysis && (
                  <EmotionGraph
                    emotionAnalysis={questionData.emotionAnalysis}
                  />
                )}
              </div>
              <div className="space-y-6">
                <Card padding="sm">
                  <h5 className="text-lg font-semibold text-gray-900 mb-2">
                    AI 피드백
                  </h5>
                  <p>{displayedQuestion.feedback}</p>
                </Card>
                {displayedQuestion.improvements &&
                  displayedQuestion.improvements.length > 0 && (
                    <Card padding="sm">
                      <h5 className="text-lg font-semibold text-gray-900 mb-2">
                        개선할 점
                      </h5>
                      <ul className="list-disc pl-5 space-y-1">
                        {displayedQuestion.improvements.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </Card>
                  )}
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <Card padding="sm">
                <h5 className="text-lg font-semibold text-gray-900 mb-2">
                  내 답변 (발표 내용)
                </h5>
                <p>{displayedQuestion.userAnswer}</p>
              </Card>
              <Card padding="sm">
                <h5 className="text-lg font-semibold text-gray-900 mb-2">
                  출제 의도
                </h5>
                <p>{displayedQuestion.intent}</p>
              </Card>
              <Card padding="sm">
                <h5 className="text-lg font-semibold text-gray-900 mb-2">
                  모범 답안
                </h5>
                <p>{displayedQuestion.modelAnswer}</p>
              </Card>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
