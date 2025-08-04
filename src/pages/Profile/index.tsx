// src/pages/Profile/index.tsx
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyPageData, deleteFile, getPreviewUrl } from './api';

import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ProfileView from './components/ProfileView';
import DocumentsList from './components/DocumentsList';
import ChangePasswordModal from './components/modal/ChangePasswordModal';
import WithdrawalModal from './components/modal/WithdrawalModal';

export default function ProfilePage() {
  console.log("--- ProfilePage component is rendering. ---");
  const queryClient = useQueryClient();

  const [isChangePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [isWithdrawalModalOpen, setWithdrawalModalOpen] = useState(false);

  // 데이터 페칭
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['myPageData'],
    queryFn: getMyPageData,
  });

  // 파일 삭제 뮤테이션
  const deleteFileMutation = useMutation({
    mutationFn: (fileUuid: string) => deleteFile(fileUuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myPageData'] });
    },
  });

  // 파일 미리보기 핸들러
  const handlePreview = async (fileUuid: string, fileType: 'resume' | 'portfolio' | 'script') => {
    try {
      const { url } = await getPreviewUrl(fileUuid, fileType);
      window.open(url, '_blank');
    } catch (err) {
      console.error('Failed to get preview URL:', err);
      alert('파일 미리보기를 열 수 없습니다.');
    }
  };

  // 로딩 및 에러 상태 처리
  if (isLoading) return <div>로딩 중...</div>;
  if (isError) return <div>오류가 발생했습니다: {error.message}</div>;

  const { profile, summary, file: documents } = data || {};

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8">
        {profile && summary && (
          <ProfileView
            user={profile}
            summary={summary}
            onChangePassword={() => setChangePasswordModalOpen(true)}
            onWithdraw={() => setWithdrawalModalOpen(true)}
          />
        )}
        {documents && (
          <DocumentsList
            documents={documents}
            onDelete={(fileUuid) => deleteFileMutation.mutate(fileUuid)}
            onPreview={handlePreview}
          />
        )}
      </main>
      <Footer />

      {/* 모달 */}
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setChangePasswordModalOpen(false)}
      />
      <WithdrawalModal
        isOpen={isWithdrawalModalOpen}
        onClose={() => setWithdrawalModalOpen(false)}
      />
    </>
  );
}

