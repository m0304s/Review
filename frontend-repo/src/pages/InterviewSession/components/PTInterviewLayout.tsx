'use client';

import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ProblemStatement from './ProblemStatement';
import Whiteboard from './Whiteboard';
import Button from '@/shared/components/Button';
import UserVideo from './UserVideo'; // ✅ 기존 UserVideo(면접과 동일)
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { Video } from 'lucide-react';

const mockPTData = {
  problemTitle: '신규 서비스 아키텍처 설계',
  problemDescription: '월 100만 사용자를 예상하는 신규 소셜 미디어 서비스의 확장 가능한 백엔드 아키텍처를 설계하고, 주요 기술 선택의 이유를 설명해주세요. 고려사항: 비용, 성능, 확장성.'
};
const MOCK_PT_RESULT_ID = 'pt-1';

export default function PTInterviewLayout() {
  const navigate = useNavigate();

  // 1. PT 세션용 고유 ID/유저 이름 생성 (일반 면접과 일관성)
  const sessionId = useMemo(() => `pt-session-${crypto.randomUUID()}`, []);
  const userName = useMemo(() => 'User-' + crypto.randomUUID(), []);

  // 2. OpenVidu 세션/퍼블리셔 연결
  const { publisher, joinSession, leaveSession } = useOpenVidu(sessionId, userName);

  useEffect(() => {
    joinSession(sessionId);
    return () => leaveSession();
  }, []);

  // 3. 발표 종료 → 세션 퇴장 및 결과 이동
  const handlePresentationFinish = () => {
    leaveSession();
    navigate(`/results/${MOCK_PT_RESULT_ID}`);
  };

  return (
    <div className="w-full h-screen flex space-x-4 p-4 bg-gray-800 text-white">
      <div className="flex-grow flex flex-col space-y-4">
        <ProblemStatement
          title={mockPTData.problemTitle}
          description={mockPTData.problemDescription}
        />
        <div className="flex-grow">
          <Whiteboard />
        </div>
      </div>
      <div className="w-80 flex flex-col space-y-4">
        <div className="aspect-video w-full">
          {/* ✅ publisher가 준비된 경우에만 영상 렌더 */}
          {publisher && (
            <UserVideo streamManager={publisher} className="object-cover" />
          )}
        </div>
        <div className="flex-grow bg-gray-700 rounded-lg p-4 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">PT 발표 진행중</h3>
            <p className="text-sm text-gray-400">준비가 끝나면 발표를 마치고 결과를 확인하세요.</p>
          </div>
          <Button onClick={handlePresentationFinish} size="lg" className="w-full">
            <Video className="mr-2" /> 발표 완료
          </Button>
        </div>
      </div>
    </div>
  );
}
