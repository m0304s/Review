'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
// import { useQuery } from '@tanstack/react-query';
// import type { Document } from '@/types/document';
// import { getMyDocumentsAPI } from '@/api/profile';

import { FiUser, FiCalendar, FiClock, FiSettings, FiLock, FiUserX, FiEdit, FiFileText } from 'react-icons/fi';

import DocumentsList from '@/components/profile/DocumentsList';
import WithdrawalModal from './modal/WithdrawalModal';
import EditProfileModal from './modal/EditProfileModal';
import ChangePasswordModal from './modal/ChangePasswordModal';

// =================================================================
// 1. ProfileHeader의 UI
// =================================================================
const ProfileHeaderContent = () => {
  const { user } = useAuthStore();
  const userStats = { completedInterviews: 12, totalPracticeTime: '4시간' };

  return (
    <div className="bg-gradient-to-r from-gray-600 to-gray-800 rounded-2xl p-8 mb-8 text-white">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
          <FiUser className="text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">{user?.name || '사용자'}</h1>
          <p className="text-gray-100 text-lg">AI 면접 코칭과 함께 성장하세요</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <FiCalendar className="text-2xl text-gray-300" />
            <div>
              <div className="text-2xl font-bold">{userStats.completedInterviews}회</div>
              <div className="text-sm text-gray-100">완료한 면접</div>
            </div>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <FiClock className="text-2xl text-gray-300" />
            <div>
              <div className="text-2xl font-bold">{userStats.totalPracticeTime}</div>
              <div className="text-sm text-gray-100">총 연습 시간</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =================================================================
// 2. ProfileInfo의 UI와 Modal 상태 관리
// =================================================================
const ProfileInfoContent = () => {
  const { user } = useAuthStore();
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  return (
    <>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">회원 정보</h2>
            <p className="text-gray-600 mt-1">면접에 필요한 기본 정보를 관리하세요</p>
          </div>
          <button 
            onClick={() => setIsEditModalOpen(true)}
            className="bg-white text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 border flex items-center"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            정보 수정
          </button>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiSettings className="w-5 h-5 mr-2 text-gray-600" />
            계정 정보
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">이름</label>
              <p className="text-gray-800 bg-gray-100 px-4 py-3 rounded-lg">{user?.name || '정보 없음'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">이메일</label>
              <p className="text-gray-800 bg-gray-100 px-4 py-3 rounded-lg">{user?.email || '정보 없음'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">아이디</label>
              <p className="text-gray-800 bg-gray-100 px-4 py-3 rounded-lg">{user?.email?.split('@')[0] || '정보 없음'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">비밀번호</label>
              <div className="flex items-center space-x-3">
                <p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg flex-1">••••••••••••</p>
                <button 
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 flex items-center whitespace-nowrap cursor-pointer"
                >
                  <FiLock className="w-4 h-4 mr-2" />
                  변경
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiSettings className="w-5 h-5 mr-2 text-gray-600" />
            계정 관리
          </h3>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-800">회원 탈퇴</h4>
                <p className="text-sm text-gray-600 mt-1">회원 탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.</p>
              </div>
              <button 
                onClick={() => setIsWithdrawModalOpen(true)}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 flex items-center whitespace-nowrap cursor-pointer"
              >
                <FiUserX className="w-4 h-4 mr-2" />
                회원 탈퇴
              </button>
            </div>
          </div>
        </div>
      </div>
      <WithdrawalModal isOpen={isWithdrawModalOpen} onClose={() => setIsWithdrawModalOpen(false)} />
      <EditProfileModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} />
      <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />
    </>
  );
};

// =================================================================
// 3. ProfileTabs의 UI
// =================================================================
interface ProfileTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const ProfileTabsContent = ({ activeTab, setActiveTab }: ProfileTabsProps) => {
  const tabs = [
    { id: 'profile', name: '프로필 정보', icon: FiUser },
    { id: 'documents', name: '지원서 관리', icon: FiFileText },
  ];

  return (
    <div className="border-b border-gray-100">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center px-6 py-4 font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-gray-600 border-b-2 border-gray-600 bg-gray-50'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <tab.icon className="mr-2" />
            {tab.name}
          </button>
        ))}
      </div>
    </div>
  );
};

// =================================================================
// 4. 최종 통합 컴포넌트: ProfileView
//    - ProfilePage의 상태 관리 로직(activeTab, useQuery)을 가져옴
//    - 위에서 정의한 Content 컴포넌트들을 조합
// =================================================================
export default function ProfileView() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="max-w-6xl mx-auto">
      <ProfileHeaderContent />
      <div className="bg-white rounded-2xl shadow-sm mb-8 overflow-hidden">
        <ProfileTabsContent activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="p-8">
          {activeTab === 'profile' && <ProfileInfoContent />}
          {activeTab === 'documents' && <DocumentsList />}
        </div>
      </div>
    </div>
  );
}
