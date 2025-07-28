// src/components/interview/session/PTInterviewLayout.tsx
import { useNavigate } from 'react-router-dom';
import ProblemStatement from './ProblemStatement';
import Whiteboard from './Whiteboard';
import VideoRecorder from './VideoRecorder';

// PT 면접 목업 데이터 (추후 API로부터 받아옴)
const mockPTData = {
  problemTitle: '신규 서비스 아키텍처 설계',
  problemDescription:
    '월 100만 사용자를 예상하는 신규 소셜 미디어 서비스의 확장 가능한 백엔드 아키텍처를 설계하고, 주요 기술 선택의 이유를 설명해주세요. 고려사항: 비용, 성능, 확장성.',
};

const MOCK_PT_RESULT_ID = 'pt-1'; // 방금 mockResultsData.ts에 추가한 ID

export default function PTInterviewLayout() {
  const navigate = useNavigate();

  const handlePresentationFinish = () => {
    // TODO: 실제로는 여기서 useMutation을 사용해 서버에 녹화 영상을 제출하고,
    // 응답으로 받은 실제 resultId를 사용해야 합니다.
    console.log('PT 발표 종료. 결과 페이지로 이동합니다...');
    navigate(`/results/${MOCK_PT_RESULT_ID}`);
  };

  return (
    <div className="w-full h-full flex space-x-4 p-4 bg-gray-800">
      {/* Left Section: Problem & Whiteboard */}
      <div className="flex-grow flex flex-col space-y-4">
        <ProblemStatement
          title={mockPTData.problemTitle}
          description={mockPTData.problemDescription}
        />
        <Whiteboard />
      </div>

      {/* Right Section: User Video & Controls */}
      <div className="w-1/4 flex flex-col space-y-4">
        <div className="aspect-video w-full">
          <VideoRecorder onStop={handlePresentationFinish} />
        </div>
        <div className="flex-grow bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-2">컨트롤 패널</h3>
          <p className="text-sm text-gray-400">
            발표 종료 버튼은 영상 하단에 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
