'use client';

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/shared/components/Button';
import type { Document } from '@/shared/types/document';
import { RiFileTextLine, RiFolderLine, RiFileEditLine } from 'react-icons/ri';

const iconMap = {
  resume: <RiFileTextLine className="text-2xl mr-4 text-gray-500" />,
  portfolio: <RiFolderLine className="text-2xl mr-4 text-gray-500" />,
  script: <RiFileEditLine className="text-2xl mr-4 text-gray-500" />,
};

interface DocumentsListProps {
  documents: Document[];
}

export default function DocumentsList({ documents }: DocumentsListProps) {
  const [typeFilter, setTypeFilter] = useState<'resume' | 'portfolio' | 'script' | ''>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const navigate = useNavigate();

  const handlePreview = (doc: Document) => {
    if (doc.fileUrl.startsWith('http')) {
      window.open(doc.fileUrl, '_blank', 'noopener,noreferrer');
    } else {
      navigate(`/preview-mock?file=${encodeURIComponent(doc.fileUrl)}`);
    }
  };

  const processedDocuments = useMemo(() => {
    let processed = [...documents];

    if (typeFilter) {
      processed = processed.filter(doc => doc.fileType === typeFilter);
    }

    if (searchTerm) {
      processed = processed.filter(doc =>
        (doc.company?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (doc.job?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      );
    }

    switch (sortBy) {
      case 'oldest':
        processed.sort((a, b) => new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime());
        break;
      case 'company':
        processed.sort((a, b) => (a.company || '').localeCompare(b.company || ''));
        break;
      case 'latest':
      default:
        processed.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
        break;
    }

    return processed;
  }, [documents, typeFilter, searchTerm, sortBy]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">서류 관리</h2>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="회사 또는 직무 키워드로 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="latest">최신순</option>
          <option value="oldest">오래된순</option>
          <option value="company">회사명순</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['resume', 'portfolio', 'script'] as const).map(type => (
          <div key={type} onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${typeFilter === type ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
            <p className="font-semibold capitalize">{type === 'resume' ? '지원서' : type === 'portfolio' ? '포트폴리오' : '답변 스크립트'}</p>
            <p className="text-2xl font-bold">{documents.filter(d => d.fileType === type).length}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        {processedDocuments.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {processedDocuments.map(doc => (
              <li key={doc.fileUuid} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center">
                  {iconMap[doc.fileType]}
                  <div>
                    <p className="font-semibold">
                      [{doc.fileType === 'resume' ? '지원서' : doc.fileType === 'portfolio' ? '포트폴리오' : '답변 스크립트'}] {doc.company} - {doc.job}
                    </p>
                    <p className="text-sm text-gray-500">업로드: {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    className="text-sm py-1 px-2"
                    onClick={() => handlePreview(doc)}
                  >
                    미리보기
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center p-8">
            <p className="text-gray-500">검색 결과가 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}