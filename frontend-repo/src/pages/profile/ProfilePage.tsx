'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileTabs from '@/components/profile/ProfileTabs';
import ProfileTabContent from '@/components/profile/ProfileTabContent';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getMyDocumentsAPI } from '@/api/profile';
import type { Document } from '@/types/document';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('documents');

  // useQuery를 사용하여 문서 데이터를 가져옵니다.
  const { 
    data: documents = [], // 데이터가 없을 경우를 대비해 기본값으로 빈 배열 설정
    isLoading,             // TanStack Query가 제공하는 로딩 상태
    isError,               // TanStack Query가 제공하는 에러 발생 여부
    error                  // TanStack Query가 제공하는 에러 객체
  } = useQuery<Document[], Error>({
    // 이 쿼리의 고유한 키입니다. 이 키를 기반으로 데이터를 캐싱합니다.
    queryKey: ['myDocuments'], 
    // 데이터를 가져올 함수입니다. Promise를 반환해야 합니다.
    queryFn: getMyDocumentsAPI,
  });

  return (
    <>
      <Header />
      <main className="px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <ProfileHeader />

          <div className="bg-white rounded-2xl shadow-sm mb-8 overflow-hidden">
            <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <ProfileTabContent 
              activeTab={activeTab} 
              documents={documents}
              loading={isLoading}
              error={isError ? error.message : null}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
