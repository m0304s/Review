import { useEffect, useRef } from 'react';
import type { StreamManager } from 'openvidu-browser';

interface Props {
  streamManager: StreamManager;
}

export default function UserVideoComponent({ streamManager }: Props) {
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
    <div className="relative">
      <video autoPlay={true} ref={videoRef} className="w-full rounded" />
      <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 text-white text-sm rounded">
        {getNicknameTag()}
      </div>
    </div>
  );
}
