import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';

export default function CompletionScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-full animate-fade-in text-center">
      <h1 className="text-4xl font-bold mb-4">면접이 완료되었습니다.</h1>
      <p className="text-lg text-gray-300 mb-8">
        수고하셨습니다. AI가 답변을 분석하고 있습니다. 잠시 후 결과를
        확인해보세요.
      </p>
      <Button onClick={() => navigate('/results/1')}>결과 보기</Button>
    </div>
  );
}
