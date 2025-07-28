'use client';

import ProfileInfo from '@/components/profile/ProfileInfo';
import DocumentsList from '@/components/profile/DocumentsList';
import type { Document } from '@/types/document';

interface ProfileTabContentProps {
  activeTab: string;
  documents: Document[];
  loading: boolean;
  error: string | null;
}

export default function ProfileTabContent({ activeTab, documents, loading, error }: ProfileTabContentProps) {
  return (
    <div className="p-8">
      {activeTab === 'profile' && <ProfileInfo />}
      {activeTab === 'documents' && (
        <DocumentsList 
          documents={documents} 
          loading={loading} 
          error={error} 
        />
      )}
    </div>
  );
}
