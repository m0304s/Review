import { useRef, useEffect } from 'react';
import Button from '@/components/ui/Button';

interface VideoRecorderProps {
  onStop: () => void;
}

export default function VideoRecorder({ onStop }: VideoRecorderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error('Error accessing webcam:', err);
        alert(
          '카메라/마이크에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.',
        );
      }
    };
    startWebcam();
    return () => {
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div className="text-center animate-fade-in">
      <div className="flex justify-center items-center mb-4">
        <i className="ri-vidicon-line text-5xl text-green-400"></i>
        <h3 className="text-2xl font-bold ml-3">답변 녹화 중...</h3>
      </div>
      <video
        ref={videoRef}
        autoPlay
        muted
        className="w-full max-w-2xl mx-auto rounded-lg mb-4 bg-gray-900"
      ></video>
      <Button onClick={onStop}>답변 완료</Button>
    </div>
  );
}
