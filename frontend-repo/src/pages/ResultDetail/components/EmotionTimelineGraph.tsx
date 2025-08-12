import { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import type { ChartEvent, ActiveElement } from 'chart.js';
import { Line } from 'react-chartjs-2';
import annotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  annotationPlugin
);

interface Expression {
  second: number;
  expression: string;
}

interface EmotionTimelineGraphProps {
  expressions: Expression[];
  currentTime: number;
  isPlaying: boolean;
  animateEmotions: boolean;
  onTimeClick?: (time: number) => void;
}

export default function EmotionTimelineGraph({
  expressions,
  currentTime,
  isPlaying,
  animateEmotions,
  onTimeClick
}: EmotionTimelineGraphProps) {
  const chartRef = useRef<ChartJS<'line'>>(null);
  const [chartData, setChartData] = useState<any>(null);

  // 감정을 점수로 변환하는 함수
  const getEmotionScore = (emotion: string): number => {
    const emotionMapping: { [key: string]: number } = {
      // 긍정 감정 (0.5 ~ 1.5)
      'happy': 1.2,
      '기쁨': 1.2,
      '자신감': 1.0,
      'surprise': 0.8,
      '놀람': 0.8,
      
      // 중립 감정 (-0.2 ~ 0.2)
      'neutral': 0,
      '중성': 0,
      
      // 부정 감정 (-0.5 ~ -1.5)
      'sad': -1.0,
      '슬픔': -1.0,
      'angry': -1.4,
      '화남': -1.4,
      'fear': -1.2,
      '두려움': -1.2,
      '긴장': -0.8,
      'disgust': -1.3,
      '혐오': -1.3
    };

    return emotionMapping[emotion] ?? 0;
  };

  // 데이터 처리 및 차트 데이터 생성
  useEffect(() => {
    if (!expressions || expressions.length === 0) {
      setChartData(null);
      return;
    }

    // 시간순으로 정렬
    const sortedExpressions = [...expressions].sort((a, b) => a.second - b.second);
    
    // 데이터 포인트 생성 (시작점과 끝점 포함)
    const dataPoints = [{ time: 0, score: 0 }]; // 시작점
    
    sortedExpressions.forEach(expr => {
      dataPoints.push({
        time: expr.second,
        score: getEmotionScore(expr.expression)
      });
    });

    // 끝점 추가 (마지막 감정 유지)
    const maxTime = Math.max(...sortedExpressions.map(e => e.second), currentTime + 5);
    if (dataPoints.length > 1) {
      dataPoints.push({
        time: maxTime,
        score: dataPoints[dataPoints.length - 1].score
      });
    }

    const labels = dataPoints.map(point => `${Math.floor(point.time)}s`);
    const data = dataPoints.map(point => point.score);

    setChartData({
      labels,
      datasets: [
        {
          label: '감정 변화',
          data,
          borderColor: (context: any) => {
            const value = context.parsed?.y ?? 0;
            if (value > 0.3) return '#4f46e5'; // 긍정 - 인디고
            if (value < -0.3) return '#ef4444'; // 부정 - 빨강
            return '#9ca3af'; // 중립 - 회색
          },
          backgroundColor: 'transparent',
          pointBackgroundColor: (context: any) => {
            const value = context.parsed?.y ?? 0;
            if (value > 0.3) return '#4f46e5';
            if (value < -0.3) return '#ef4444';
            return '#9ca3af';
          },
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 3,
          tension: 0.4,
          fill: false
        }
      ]
    });
  }, [expressions, currentTime]);

  // 차트 옵션
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: animateEmotions ? 1000 : 0,
      easing: 'easeInOutQuart' as const,
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const score = context.parsed.y;
            let emotionText = '중립';
            if (score > 0.3) emotionText = '긍정';
            else if (score < -0.3) emotionText = '부정';
            
            return `${emotionText} (${score.toFixed(1)})`;
          }
        }
      },
      annotation: {
        annotations: {
          currentTime: {
            type: 'line' as const,
            xMin: Math.floor(currentTime),
            xMax: Math.floor(currentTime),
            borderColor: '#dc2626',
            borderWidth: 2,
            borderDash: [5, 5],
            label: {
              display: true,
              content: `${Math.floor(currentTime)}s`,
              position: 'start' as const,
              backgroundColor: '#dc2626',
              color: '#ffffff',
              font: {
                size: 10
              }
            }
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: '시간',
          color: '#6b7280',
          font: {
            size: 12,
            weight: 'bold' as const
          }
        },
        grid: {
          color: '#e5e7eb'
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 11
          }
        }
      },
      y: {
        min: -1.5,
        max: 1.5,
        title: {
          display: false
        },
        grid: {
          color: (context: any) => {
            const value = context.tick.value;
            if (value === 0) return '#9ca3af'; // 중립선 강조
            return '#e5e7eb';
          },
          lineWidth: (context: any) => {
            return context.tick.value === 0 ? 2 : 1;
          }
        },
        ticks: {
          display: false,
          stepSize: 0.5
        },
        // Y축 영역별 배경색을 위한 추가 설정은 CSS로 처리
      }
    },
    onClick: (event: ChartEvent, _elements: ActiveElement[]) => {
      if (onTimeClick && chartRef.current) {
        const canvasPosition = (ChartJS as any).helpers.getRelativePosition(event, chartRef.current);
        const dataX = chartRef.current.scales.x.getValueForPixel(canvasPosition.x);
        
        if (typeof dataX === 'number' && dataX >= 0) {
          // 실제 시간 값으로 변환 (라벨이 "Xs" 형태이므로)
          const timeValue = Math.max(0, dataX);
          onTimeClick(timeValue);
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    }
  };

  if (!chartData) {
    return (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <p className="text-gray-500">감정 데이터가 없습니다.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-semibold text-gray-800">감정 변화 그래프</h4>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></div>
          <span className="text-xs text-gray-600 font-mono">
            {Math.floor(currentTime)}s
          </span>
        </div>
      </div>
      
      {/* Y축 범위 레이블 */}
      <div className="relative">
        <div className="absolute left-0 top-4 text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded z-10">
          긍정
        </div>
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded z-10">
          중립
        </div>
        <div className="absolute left-0 bottom-4 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded z-10">
          부정
        </div>
        
        {/* 차트 컨테이너 */}
        <div className="h-64 bg-gradient-to-b from-indigo-50 via-gray-50 to-red-50 rounded-lg p-4 ml-12">
          <Line ref={chartRef} data={chartData} options={options} />
        </div>
      </div>
      
      {/* 범례 */}
      <div className="flex justify-center space-x-6 text-xs mt-3">
        <div className="flex items-center">
          <div className="w-3 h-0.5 bg-indigo-500 mr-2"></div>
          <span>긍정 감정</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-0.5 bg-gray-500 mr-2"></div>
          <span>중립 감정</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-0.5 bg-red-500 mr-2"></div>
          <span>부정 감정</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-0.5 bg-red-600 border-dashed border-t mr-2"></div>
          <span>현재 재생 위치</span>
        </div>
      </div>
      
      {onTimeClick && (
        <p className="text-xs text-gray-500 text-center mt-2">
          💡 그래프를 클릭하면 해당 시점으로 이동합니다 | 🔴 빨간 점선이 현재 재생 위치입니다
        </p>
      )}
    </div>
  );
}