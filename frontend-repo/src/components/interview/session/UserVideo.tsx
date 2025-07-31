import { useEffect, useRef } from 'react';
import type { StreamManager } from 'openvidu-browser';

interface Props {
  streamManager: StreamManager;
  className?: string; 
}

export default function UserVideo({ streamManager, className }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (streamManager && videoRef.current) {
      streamManager.addVideoElement(videoRef.current);
    }
  }, [streamManager]);

  const getNicknameTag = () => {
    try {
      return JSON.parse(streamManager.stream.connection.data).clientData;
    } catch {
      return '';
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* 2️⃣ className 전달 → Tailwind object-cover 등 적용 */}
      <video
        ref={videoRef}
        autoPlay
        className={`w-full h-full rounded ${className ?? ''}`}
      />
      <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 text-white text-sm rounded">
        {getNicknameTag()}
      </div>
    </div>
  );
}
