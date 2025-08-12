// import React from 'react'; // Not needed in this component

interface Segment {
  start: number;
  end: number;
  text: string;
  intent: string;
}

interface VideoSubtitleProps {
  segments: Segment[];
  currentTime: number;
  className?: string;
}

export default function VideoSubtitle({ segments, currentTime, className = '' }: VideoSubtitleProps) {
  // 현재 시간에 해당하는 세그먼트 찾기
  const currentSegment = segments.find(segment => 
    currentTime >= segment.start && currentTime <= segment.end
  );

  if (!currentSegment) {
    return (
      <div className={`bg-gray-100 text-gray-500 p-6 rounded-lg text-center min-h-[80px] flex items-center justify-center shadow-md ${className}`}>
        <p className="text-base">재생 중인 구간에 해당하는 분석이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className={`bg-gray-100 p-6 rounded-lg shadow-md ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 mr-4">
          <p className="text-gray-800 text-lg leading-relaxed font-medium">
            {currentSegment.text}
          </p>
        </div>
        <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap shadow-sm">
          {currentSegment.intent}
        </span>
      </div>
    </div>
  );
}