interface QuestionCardProps {
  question: string;
  countdown: number | null;
}

export default function QuestionCard({
  question,
  countdown,
}: QuestionCardProps) {
  return (
    <div className="bg-gray-800 p-8 rounded-lg text-center animate-fade-in">
      <div className="flex justify-center items-center mb-6">
        <i className="ri-questionnaire-line text-5xl text-blue-400"></i>
      </div>
      <p className="text-lg text-gray-400 mb-4">Question</p>
      <h2 className="text-3xl font-bold mb-6 h-24 flex items-center justify-center">
        {question}
      </h2>
      {countdown !== null && (
        <div>
          <p className="text-yellow-400 mb-2">답변 준비 시간</p>
          <p className="text-6xl font-bold text-yellow-400">{countdown}</p>
        </div>
      )}
    </div>
  );
}
