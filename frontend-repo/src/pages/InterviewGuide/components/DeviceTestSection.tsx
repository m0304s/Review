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
  const audioMeterRef = useRef<HTMLDivElement>(null); // canvas 대신 div 참조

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

          // --- 막대 그래프 로직 ---
          if (audioMeterRef.current) {
            // dataArray에서 평균 볼륨 계산
            const average = dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
            // 볼륨을 0-100 범위의 퍼센트로 변환 (최대 128을 기준으로)
            const volumePercent = Math.min(100, (average / 128) * 100);
            
            // div의 높이를 조절하여 막대 그래프 효과 생성
            audioMeterRef.current.style.height = `${volumePercent}%`;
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
    <div className="w-full flex justify-center">
      <div className="w-full max-w-4xl ml-24">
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
            <div className="w-1/2 flex-grow bg-gray-900 rounded-lg overflow-hidden shadow-inner flex items-center justify-center p-4">
              {micError 
                ? <div className="w-full h-full flex items-center justify-center text-red-500 p-4 text-center">{micError}</div>
                : (
                  <div className="w-24 h-full bg-gray-700 rounded-lg flex items-end">
                    <div
                      ref={audioMeterRef}
                      className="w-full bg-green-500 rounded-lg transition-all duration-75"
                      style={{ height: '0%' }}
                    ></div>
                  </div>
                )
              }
            </div>
            <p className="text-sm text-gray-500 mt-2">마이크에 소리가 입력되면 위 그래프가 움직입니다.</p>
          </div>
        </div>
      </div>
    </div>
  );
}