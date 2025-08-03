'use client';

import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProblemStatement from './ProblemStatement';
import Whiteboard from './Whiteboard';
import Button from '@/shared/components/Button';
import { MicOff, Video } from 'lucide-react';

const mockPTData = {
  problemTitle: '신규 서비스 아키텍처 설계',
  problemDescription: '월 100만 사용자를 예상하는 신규 소셜 미디어 서비스의 확장 가능한 백엔드 아키텍처를 설계하고, 주요 기술 선택의 이유를 설명해주세요. 고려사항: 비용, 성능, 확장성.'
};

const MOCK_PT_RESULT_ID = 'pt-1';

const UserVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setError(null);
      } catch (err) {
        console.error("Error accessing webcam:", err);
        setError("카메라/마이크에 접근할 수 없습니다.");
      }
    };
    startWebcam();
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  return (
    <div className="w-full h-full bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
       {error ? (
        <div className="text-center text-red-400 p-2">
          <MicOff className="w-8 h-8 mx-auto mb-2" />
          <p className="text-xs">{error}</p>
        </div>
      ) : (
        <video ref={videoRef} autoPlay muted className="w-full h-full object-cover scale-x-[-1]"></video>
      )}
    </div>
  )
}

export default function PTInterviewLayout() {
  const navigate = useNavigate();

  const handlePresentationFinish = () => {
    console.log('PT 발표 종료. 결과 페이지로 이동합니다...');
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
          <UserVideo />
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