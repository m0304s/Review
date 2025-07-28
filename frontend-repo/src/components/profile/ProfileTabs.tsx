// src/components/profile/ProfileTabs.tsx
'use client';

import { FiUser, FiFileText } from 'react-icons/fi';

interface ProfileTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function ProfileTabs({
  activeTab,
  setActiveTab,
}: ProfileTabsProps) {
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
}
