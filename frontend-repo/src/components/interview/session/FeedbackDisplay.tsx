import Button from '@/components/ui/Button';

interface FeedbackDisplayProps {
  question: string;
  userAnswer: string;
  feedback: string;
  onNext: () => void;
  onRetry: () => void;
}

export default function FeedbackDisplay({
  question,
  userAnswer: _userAnswer,
  feedback,
  onNext,
  onRetry,
}: FeedbackDisplayProps) {
  return (
    <div className="space-y-6 animate-fade-in w-full">
      <div className="flex justify-center items-center mb-4">
        <i className="ri-feedback-line text-5xl text-purple-400"></i>
        <h2 className="text-3xl font-bold ml-3">AI 피드백</h2>
      </div>
      <p className="text-center text-lg text-gray-300 mb-6">
        "{question}" 질문에 대한 분석 결과입니다.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">내 답변 영상</h3>
          <div className="w-full h-48 bg-black rounded flex items-center justify-center text-gray-400">
            (답변 영상)
          </div>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">피드백 및 개선점</h3>
          <p className="text-gray-300">{feedback}</p>
        </div>
      </div>
      <div className="text-center mt-6 flex justify-center space-x-4">
        <Button variant="outline" onClick={onRetry}>
          다시 답변하기
        </Button>
        <Button onClick={onNext}>다음 질문으로</Button>
      </div>
    </div>
  );
}
