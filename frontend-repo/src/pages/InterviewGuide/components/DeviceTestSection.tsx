'use client';

import { useState, useRef, useEffect } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface DeviceTestSectionProps {
  onReadyChange: (isReady: boolean) => void;
}

export default function DeviceTestSection({ onReadyChange }: DeviceTestSectionProps) {
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    const setupDevices = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioCtx();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.minDecibels = -90;
        analyser.maxDecibels = -10;
        analyser.smoothingTimeConstant = 0.85;
        analyser.fftSize = 32;
        source.connect(analyser);

        const canvas = canvasRef.current;
        if (!canvas) return;

        const canvasCtx = canvas.getContext('2d');
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
          animationFrameIdRef.current = requestAnimationFrame(draw);
          analyser.getByteFrequencyData(dataArray);

          if (canvasCtx) {
            canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
            const average = dataArray.reduce((acc, val) => acc + val, 0) / bufferLength;
            const barWidth = (average / 255) * canvas.width;

            const gradient = canvasCtx.createLinearGradient(0, 0, canvas.width, 0);
            gradient.addColorStop(0, '#6EE7B7');
            gradient.addColorStop(1, '#3B82F6');
            
            canvasCtx.fillStyle = gradient;
            canvasCtx.fillRect(0, 0, barWidth, canvas.height);
          }
        };
        
        draw();
        setError(null);
        setIsReady(true);
        onReadyChange(true);

      } catch (err) {
        let message = "카메라와 마이크 접근이 차단되었거나 장치를 찾을 수 없습니다.";
        if (err instanceof Error) {
            if (err.name === 'NotFoundError') {
                message = "연결된 카메라 또는 마이크를 찾을 수 없습니다. 장치 연결을 확인해주세요.";
            } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                message = "카메라와 마이크 사용 권한이 거부되었습니다. 브라우저 설정을 확인해주세요.";
            }
        }
        setError(message);
        setIsReady(false);
        onReadyChange(false);
      }
    };

    setupDevices();

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [onReadyChange]);

  return (
    <div className="w-full bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-sm">
      <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-inner relative">
        {error 
          ? <div className="w-full h-full flex items-center justify-center text-white p-4 text-center text-sm">{error}</div>
          : <video ref={videoRef} autoPlay muted className="w-full h-full object-cover scale-x-[-1]"></video>
        }
        <div className="absolute bottom-2 left-2 right-2 bg-black/30 backdrop-blur-sm p-2 rounded-md">
          <canvas ref={canvasRef} className="w-full h-3 rounded-full"></canvas>
        </div>
      </div>
      <div className="mt-3 text-center">
        {isReady ? (
          <div className="flex items-center justify-center text-green-600">
            <CheckCircle className="w-4 h-4 mr-2" />
            <p className="text-sm font-medium">카메라와 마이크가 준비되었습니다.</p>
          </div>
        ) : (
          <div className="flex items-center justify-center text-red-600">
            <AlertTriangle className="w-4 h-4 mr-2" />
            <p className="text-sm font-medium">장비 확인이 필요합니다.</p>
          </div>
        )}
        <p className="text-xs text-gray-500 mt-1">마이크에 말하면 하단 막대가 움직입니다.</p>
      </div>
    </div>
  );
}
