// src/components/profile/ProfileHeader.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import { FiUser, FiCalendar, FiClock } from 'react-icons/fi';

export default function ProfileHeader() {
  const { user } = useAuthStore();

  // This data should be fetched from an API in a real application
  const userStats = {
    completedInterviews: 12,
    totalPracticeTime: '4시간',
  };

  return (
    <div className="bg-gradient-to-r from-gray-600 to-gray-800 rounded-2xl p-8 mb-8 text-white">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
          <FiUser className="text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">{user?.name || '사용자'}</h1>
          <p className="text-gray-100 text-lg">
            AI 면접 코칭과 함께 성장하세요
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <FiCalendar className="text-2xl text-gray-300" />
            <div>
              <div className="text-2xl font-bold">
                {userStats.completedInterviews}회
              </div>
              <div className="text-sm text-gray-100">완료한 면접</div>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <FiClock className="text-2xl text-gray-300" />
            <div>
              <div className="text-2xl font-bold">
                {userStats.totalPracticeTime}
              </div>
              <div className="text-sm text-gray-100">총 연습 시간</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
