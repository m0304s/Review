'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Mic, Check, AlertTriangle } from 'lucide-react';

const VolumeBar = ({ volume }: { volume: number }) => {
  const width = Math.min(100, Math.max(0, volume * 200)); // volume can be scaled
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <motion.div
        className="bg-green-500 h-2.5 rounded-full"
        style={{ width: `${width}%` }}
        initial={{ width: 0 }}
        animate={{ width: `${width}%` }}
        transition={{ duration: 0.1 }}
      />
    </div>
  );
};

export default function DeviceTestSection({ onReadyChange }: { onReadyChange: (isReady: boolean) => void }) {
  const [camStatus, setCamStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const [micStatus, setMicStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const [micVolume, setMicVolume] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const setupAudioAnalysis = (audioStream: MediaStream) => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const audioContext = audioContextRef.current;
      analyserRef.current = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(audioStream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateVolume = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((acc, val) => acc + val, 0) / bufferLength;
          setMicVolume(average / 128); // Normalize to 0-1 range
        }
        animationFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();
    };

    const checkDevices = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        
        // Camera check
        if (stream.getVideoTracks().length > 0) {
          setCamStatus('ok');
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } else {
          setCamStatus('error');
        }

        // Microphone check
        if (stream.getAudioTracks().length > 0) {
          setMicStatus('ok');
          setupAudioAnalysis(stream);
        } else {
          setMicStatus('error');
        }

      } catch (err) {
        console.error("장치 접근 오류:", err);
        setCamStatus('error');
        setMicStatus('error');
      }
    };

    checkDevices();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      audioContextRef.current?.close();
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    onReadyChange(camStatus === 'ok' && micStatus === 'ok');
  }, [camStatus, micStatus, onReadyChange]);

  const getStatusIndicator = (status: 'ok' | 'error' | 'checking') => {
    if (status === 'ok') return <Check className="w-5 h-5 text-green-500" />;
    if (status === 'error') return <AlertTriangle className="w-5 h-5 text-red-500" />;
    return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>;
  }

  return (
    <motion.div
      className="bg-white/80 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/30"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="mt-4 space-y-3">
        <div className="flex items-center">
          <Camera className="w-5 h-5 mr-3 text-gray-600 flex-shrink-0" />
          <span className="text-gray-800 font-medium mr-2">카메라</span>
          {getStatusIndicator(camStatus)}
        </div>
        
      <div className="relative">
        <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-lg bg-gray-900 aspect-video" />
        {camStatus !== 'ok' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 rounded-lg">
            {camStatus === 'checking' && <div className="w-8 h-8 border-4 border-white/50 border-t-white rounded-full animate-spin"></div>}
            {camStatus === 'error' && (
              <div className="text-center text-white">
                <AlertTriangle className="w-10 h-10 mx-auto mb-2 text-red-400" />
                <p>카메라를 연결할 수 없습니다.</p>
              </div>
            )}
          </div>
        )}
      </div>
      
        <div className="flex items-center">
          <Mic className="w-5 h-5 mr-3 text-gray-600 flex-shrink-0" />
          <span className="text-gray-800 font-medium mr-2">마이크</span>
          {getStatusIndicator(micStatus)}
        </div>
        {micStatus === 'ok' && (
          <div className="pt-2">
            <VolumeBar volume={micVolume} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
