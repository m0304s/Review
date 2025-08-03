'use client';

import { useState, useRef, useEffect } from 'react';

interface DeviceTestSectionProps {
  onReadyChange: (isReady: boolean) => void;
}

export default function DeviceTestSection({ onReadyChange }: DeviceTestSectionProps) {
  const [camError, setCamError] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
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
        setCamError(null);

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
            
            const barWidth = (canvas.width / bufferLength) * 2;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
              const barHeight = dataArray[i];
              
              const r = barHeight + 25 * (i/bufferLength);
              const g = 250 * (i/bufferLength);
              const b = 50;

              canvasCtx.fillStyle = `rgb(${r},${g},${b})`;
              canvasCtx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);

              x += barWidth + 1;
            }
          }
        };
        
        draw();
        setMicError(null);
        onReadyChange(true);

      } catch (err) {
        let camMessage = "카메라 접근이 차단되었거나 장치를 찾을 수 없습니다.";
        let micMessage = "마이크 접근이 차단되었거나 장치를 찾을 수 없습니다.";

        if (err instanceof Error) {
            if (err.name === 'NotFoundError') {
                camMessage = "카메라를 찾을 수 없습니다. 연결을 확인해주세요.";
                micMessage = "마이크를 찾을 수 없습니다. 연결을 확인해주세요.";
            } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                camMessage = "카메라 권한이 거부되었습니다. 브라우저 설정을 확인해주세요.";
                micMessage = "마이크 권한이 거부되었습니다. 브라우저 설정을 확인해주세요.";
            }
        }
        setCamError(camMessage);
        setMicError(micMessage);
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
    <div className="w-full bg-white p-8 rounded-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col items-center p-6 bg-gray-50 rounded-xl border">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">카메라 확인</h3>
          <div className="w-full aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-inner">
            {camError 
              ? <div className="w-full h-full flex items-center justify-center text-red-500 p-4 text-center">{camError}</div>
              : <video ref={videoRef} autoPlay muted className="w-full h-full object-cover scale-x-[-1]"></video>
            }
          </div>
        </div>
        
        <div className="flex flex-col items-center p-6 bg-gray-50 rounded-xl border">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">마이크 확인</h3>
          <div className="w-full aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-inner flex items-center justify-center">
            {micError 
              ? <div className="w-full h-full flex items-center justify-center text-red-500 p-4 text-center">{micError}</div>
              : <canvas ref={canvasRef} className="w-full h-24"></canvas>
            }
          </div>
          <p className="text-sm text-gray-500 mt-3">마이크에 소리가 입력되면 위 그래프가 움직입니다.</p>
        </div>
      </div>
    </div>
  );
}