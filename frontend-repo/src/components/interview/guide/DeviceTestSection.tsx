'use client';

import { useState, useRef, useEffect } from 'react';

interface DeviceTestSectionProps {
  onReadyChange: (isReady: boolean) => void;
}

export default function DeviceTestSection({
  onReadyChange,
}: DeviceTestSectionProps) {
  const [camError, setCamError] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 스트림, 오디오 컨텍스트, 애니메이션 프레임을 관리하기 위한 ref
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    const setupDevices = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        streamRef.current = stream;

        // 1. 카메라 설정
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCamError(null);

        // 2. 마이크 시각화 설정 (Web Audio API)
        const audioContext = new (window.AudioContext ||
          window.webkitAudioContext)();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);

        const canvas = canvasRef.current;
        if (!canvas) return;

        const canvasCtx = canvas.getContext('2d');
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
          animationFrameIdRef.current = requestAnimationFrame(draw);
          analyser.getByteTimeDomainData(dataArray);

          if (canvasCtx) {
            canvasCtx.fillStyle = '#F9FAFB'; // bg-gray-50
            canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
            canvasCtx.lineWidth = 2;
            canvasCtx.strokeStyle = '#2563EB'; // text-blue-600

            canvasCtx.beginPath();
            const sliceWidth = (canvas.width * 1.0) / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
              const v = dataArray[i] / 128.0;
              const y = (v * canvas.height) / 2;

              if (i === 0) {
                canvasCtx.moveTo(x, y);
              } else {
                canvasCtx.lineTo(x, y);
              }
              x += sliceWidth;
            }
            canvasCtx.lineTo(canvas.width, canvas.height / 2);
            canvasCtx.stroke();
          }
        };
        draw();
        setMicError(null);

        onReadyChange(true);
      } catch (err) {
        let camMessage = '카메라 접근이 차단되었거나 장치를 찾을 수 없습니다.';
        let micMessage = '마이크 접근이 차단되었거나 장치를 찾을 수 없습니다.';

        if (err instanceof Error) {
          if (err.name === 'NotFoundError') {
            camMessage = '카메라를 찾을 수 없습니다. 연결을 확인해주세요.';
            micMessage = '마이크를 찾을 수 없습니다. 연결을 확인해주세요.';
          } else if (
            err.name === 'NotAllowedError' ||
            err.name === 'PermissionDeniedError'
          ) {
            camMessage =
              '카메라 권한이 거부되었습니다. 브라우저 설정을 확인해주세요.';
            micMessage =
              '마이크 권한이 거부되었습니다. 브라우저 설정을 확인해주세요.';
          }
        }
        setCamError(camMessage);
        setMicError(micMessage);
        onReadyChange(false);
      }
    };

    setupDevices();

    // Cleanup 함수
    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      if (
        audioContextRef.current &&
        audioContextRef.current.state !== 'closed'
      ) {
        audioContextRef.current.close();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [onReadyChange]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">카메라</h3>
          {camError ? (
            <div className="w-full h-40 flex items-center justify-center text-red-500 bg-gray-100 rounded-md">
              <p>{camError}</p>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              muted
              className="w-full h-40 bg-gray-900 rounded-md"
            ></video>
          )}
        </div>
        <div className="p-4 border rounded-lg flex flex-col justify-center">
          <h3 className="font-semibold mb-2">마이크</h3>
          {micError ? (
            <div className="w-full h-40 flex items-center justify-center text-red-500 bg-gray-100 rounded-md">
              <p>{micError}</p>
            </div>
          ) : (
            <div className="w-full h-40 bg-gray-50 rounded-md">
              <canvas ref={canvasRef} className="w-full h-full"></canvas>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
