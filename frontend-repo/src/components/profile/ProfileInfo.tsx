// src/components/profile/ProfileInfo.tsx
'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { FiSettings, FiLock, FiUserX, FiEdit } from 'react-icons/fi';
import WithdrawalModal from './WithdrawalModal';
import EditProfileModal from './EditProfileModal';
import ChangePasswordModal from './ChangePasswordModal';

export default function ProfileInfo() {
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
            <p className="text-gray-600 mt-1">
              면접에 필요한 기본 정보를 관리하세요
            </p>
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
              <label className="block text-sm font-medium text-gray-400 mb-2">
                이름
              </label>
              <p className="text-gray-800 bg-gray-100 px-4 py-3 rounded-lg">
                {user?.name || '정보 없음'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                이메일
              </label>
              <p className="text-gray-800 bg-gray-100 px-4 py-3 rounded-lg">
                {user?.email || '정보 없음'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                아이디
              </label>
              <p className="text-gray-800 bg-gray-100 px-4 py-3 rounded-lg">
                {user?.email?.split('@')[0] || '정보 없음'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <div className="flex items-center space-x-3">
                <p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg flex-1">
                  ••••••••••••
                </p>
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
                <p className="text-sm text-gray-600 mt-1">
                  회원 탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.
                </p>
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

      {/* Modals */}
      <WithdrawalModal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
      />
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
}
