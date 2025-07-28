import Card from '@/components/ui/Card';
import type { Result } from '@/types/result';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
}

const StatCard = ({ label, value, unit }: StatCardProps) => (
  <Card className="shadow-sm" padding="sm">
    <div className="text-sm text-gray-600 mb-1">{label}</div>
    <div className="text-lg font-semibold text-gray-900">
      {value}
      {unit && <span className="text-base font-normal ml-1">{unit}</span>}
    </div>
  </Card>
);

interface ResultSummaryProps {
  result: Result;
}

export default function ResultSummary({ result }: ResultSummaryProps) {
  return (
    <Card className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            면접 결과 상세보기
          </h1>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>{result.company}</span>
            <span>•</span>
            <span>{result.position}</span>
            <span>•</span>
            <span>{result.interviewType}</span>
            <span>•</span>
            <span>
              {result.interviewDate} {result.time}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="소요 시간" value={result.duration || 'N/A'} />
        <StatCard label="질문 수" value={result.questions.length} unit="개" />
        <StatCard label="종합 점수" value={result.overallScore} unit="점" />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">AI 총평</h3>
        <p className="text-gray-600 bg-gray-50 p-4 rounded-md">
          {result.summary}
        </p>
      </div>
    </Card>
  );
}
