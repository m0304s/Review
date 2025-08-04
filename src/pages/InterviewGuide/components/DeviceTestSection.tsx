'use client';

import { useState, useRef, useEffect } from 'react';

interface DeviceTestSectionProps {
  onReadyChange: (isReady: boolean) => void;
}

// window 객체에 webkitAudioContext가 있을 수 있음을 타입스크립트에게 알려줍니다.
interface IWindow extends Window {
  webkitAudioContext?: typeof AudioContext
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

        const AudioCtx = window.AudioContext || (window as IWindow).webkitAudioContext;
        if (!AudioCtx) {
          throw new Error('AudioContext is not supported in this browser.');
        }
        
        const audioContext = new AudioCtx();
        audioContextRef.current = audioContext;
        const analyser = audioContext.createAnalyser();
        audioContext.createMediaStreamSource(stream).connect(analyser);
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
          animationFrameIdRef.current = requestAnimationFrame(draw);
          analyser.getByteFrequencyData(dataArray);

          if (canvasRef.current) {
            const canvas = canvasRef.current;
            const canvasCtx = canvas.getContext('2d');
            if (!canvasCtx) return;

            canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

            const barWidth = (canvas.width / bufferLength) * 0.7;
            const spacing = barWidth * 0.4;
            const totalBarWidth = barWidth + spacing;
            const totalWidth = totalBarWidth * bufferLength;
            let x = (canvas.width - totalWidth) / 2;
            
            const centerY = canvas.height / 2;

            const gradient = canvasCtx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#93c5fd'); // blue-300
            gradient.addColorStop(0.5, '#3b82f6'); // blue-600
            gradient.addColorStop(1, '#93c5fd'); // blue-300
            canvasCtx.fillStyle = gradient;

            for (let i = 0; i < bufferLength; i++) {
              const barHeight = dataArray[i] * 0.75;
              if (barHeight < 2) continue;

              const y = centerY - barHeight / 2;
              const radius = barWidth / 2;

              canvasCtx.beginPath();
              canvasCtx.moveTo(x + radius, y);
              canvasCtx.arcTo(x + barWidth, y, x + barWidth, y + barHeight, radius);
              canvasCtx.arcTo(x + barWidth, y + barHeight, x, y + barHeight, radius);
              canvasCtx.arcTo(x, y + barHeight, x, y, radius);
              canvasCtx.arcTo(x, y, x + barWidth, y, radius);
              canvasCtx.closePath();
              canvasCtx.fill();

              x += totalBarWidth;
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
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col items-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">카메라 확인</h3>
          <div className="w-full aspect-[4/3] bg-gray-900 rounded-lg overflow-hidden shadow-inner">
            {camError 
              ? <div className="w-full h-full flex items-center justify-center text-red-500 p-4 text-center">{camError}</div>
              : <video ref={videoRef} autoPlay muted className="w-full h-full object-cover scale-x-[-1]"></video>
            }
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">마이크 확인</h3>
          <div className="w-full aspect-[4/3] bg-gray-900 rounded-lg overflow-hidden shadow-inner flex items-center justify-center">
            {micError 
              ? <div className="w-full h-full flex items-center justify-center text-red-500 p-4 text-center">{micError}</div>
              : <canvas ref={canvasRef} className="w-full h-full"></canvas>
            }
          </div>
          <p className="text-sm text-gray-500 mt-2">마이크에 소리가 입력되면 위 그래프가 움직입니다.</p>
        </div>
      </div>
    </div>
  );
}