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
    joinSession();
    return () => leaveSession();
  }, []);

  // 3. 발표 종료 → 세션 퇴장 및 결과 이동
  const handlePresentationFinish = () => {
    leaveSession();
    navigate(`/results/${MOCK_PT_RESULT_ID}`);
  };

  return (
    <div className="w-full text-gray-800 p-4 md:p-8">
       <header className="w-full max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">PT 면접</h1>
        <p className="text-gray-600">주어진 문제에 대해 화이트보드를 사용하여 발표를 진행해주세요.</p>
      </header>
      <main className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Main Content: Whiteboard and Problem */}
        <div className="flex-grow flex flex-col gap-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <ProblemStatement
              title={mockPTData.problemTitle}
              description={mockPTData.problemDescription}
            />
          </div>
          <div className="flex-grow min-h-[500px] bg-white rounded-2xl shadow-lg border border-gray-200">
            <Whiteboard />
          </div>
        </div>

        {/* Side Panel: Camera and Controls */}
        <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-8">
          <div className="aspect-video w-full bg-black rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            {publisher && (
              <UserVideo streamManager={publisher} className="w-full h-full object-cover" />
            )}
          </div>
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">PT 발표 진행중</h3>
              <p className="text-sm text-gray-600">준비가 끝나면 발표를 마치고 결과를 확인하세요.</p>
            </div>
            <Button onClick={handlePresentationFinish} size="lg" className="w-full mt-6">
              <Video className="mr-2" /> 발표 완료
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
