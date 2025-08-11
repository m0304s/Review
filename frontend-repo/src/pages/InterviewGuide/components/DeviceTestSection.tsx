'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Mic, Check, AlertTriangle } from 'lucide-react';

import Button from '@/shared/components/Button';

const DeviceStatus = ({ label, status }: { label: string; status: 'ok' | 'error' | 'checking' }) => (
  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
    <div className="flex items-center">
      {label === '카메라' ? (
        <Camera className="w-5 h-5 mr-3 text-gray-500" />
      ) : (
        <Mic className="w-5 h-5 mr-3 text-gray-500" />
      )}
      <span className="text-gray-700 font-medium">{label}</span>
    </div>
    <div className="flex items-center">
      {status === 'ok' && <Check className="w-5 h-5 text-green-500" />}
      {status === 'error' && <AlertTriangle className="w-5 h-5 text-red-500" />}
      {status === 'checking' && <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>}
      <span className="ml-2 text-sm text-gray-600">
        {status === 'ok' ? '연결됨' : status === 'error' ? '오류' : '확인 중...'}
      </span>
    </div>
  </div>
);

export default function DeviceTestSection({ onReadyChange }: { onReadyChange: (isReady: boolean) => void }) {
  const [camStatus, setCamStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const [micStatus, setMicStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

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
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    onReadyChange(camStatus === 'ok' && micStatus === 'ok');
  }, [camStatus, micStatus, onReadyChange]);

  return (
    <motion.div
      className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-lg bg-gray-900 aspect-video mb-4" />
      <div className="space-y-4">
        <DeviceStatus label="카메라" status={camStatus} />
        <DeviceStatus label="마이크" status={micStatus} />
      </div>
    </motion.div>
  );
}
