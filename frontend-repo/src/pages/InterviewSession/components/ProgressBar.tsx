'use client';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  questionsPerSet?: number;
}

export default function ProgressBar({
  currentQuestionIndex,
  totalQuestions,
  questionsPerSet = 3,
}: ProgressBarProps) {
  if (totalQuestions === 0) return null;

  const totalSets = Math.ceil(totalQuestions / questionsPerSet);
  const currentSetIndex = Math.floor(currentQuestionIndex / questionsPerSet);
  const questionInSetIndex = currentQuestionIndex % questionsPerSet;

  return (
    <div className="w-full mb-6">
      <div className="flex justify-between items-center mb-2">
        <span className="text-lg font-bold text-gray-800">
          Interview Progress
        </span>
        <span className="text-sm font-semibold text-gray-600">
          Set {currentSetIndex + 1} / {totalSets}
        </span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: totalSets }).map((_, setIdx) => (
          <div key={setIdx} className="flex-grow bg-gray-200 rounded-full h-3 flex gap-1 p-0.5">
            {Array.from({ length: questionsPerSet }).map((_, qIdx) => {
              const isCompleted = setIdx < currentSetIndex || (setIdx === currentSetIndex && qIdx < questionInSetIndex);
              const isCurrent = setIdx === currentSetIndex && qIdx === questionInSetIndex;

              return (
                <motion.div
                  key={qIdx}
                  className="flex-grow h-full rounded-full"
                  initial={{ scale: 0 }}
                  animate={{
                    scale: 1,
                    backgroundColor: isCurrent
                      ? '#3b82f6' // blue-500
                      : isCompleted
                      ? '#6b7280' // gray-500
                      : '#e5e7eb', // gray-200
                  }}
                  transition={{ duration: 0.5, delay: (setIdx * questionsPerSet + qIdx) * 0.05 }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}