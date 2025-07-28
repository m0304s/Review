'use client';

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import type { Document } from '@/types/document';
import { RiFileTextLine, RiFolderLine, RiFileEditLine } from 'react-icons/ri';

interface DocumentsListProps {
  documents: Document[];
  loading: boolean;
  error: string | null;
}

const iconMap = {
  resume: <RiFileTextLine className="text-2xl mr-4 text-gray-500" />,
  portfolio: <RiFolderLine className="text-2xl mr-4 text-gray-500" />,
  other: <RiFileEditLine className="text-2xl mr-4 text-gray-500" />,
};

export default function DocumentsList({
  documents,
  loading,
  error,
}: DocumentsListProps) {
  const [typeFilter, setTypeFilter] = useState<
    'resume' | 'portfolio' | 'other' | ''
  >('');
  const navigate = useNavigate();

  const handlePreview = (doc: Document) => {
    if (doc.fileUrl.startsWith('http')) {
      window.open(doc.fileUrl, '_blank', 'noopener,noreferrer');
    } else {
      navigate(`/preview-mock?file=${encodeURIComponent(doc.fileName)}`);
    }
  };

  const filteredDocuments = useMemo(() => {
    if (!typeFilter) return documents;
    return documents.filter((doc) => doc.fileType === typeFilter);
  }, [documents, typeFilter]);

  if (loading) {
    return (
      <div className="text-center p-8">
        <p className="text-lg text-gray-600">
          문서 목록을 불러오는 중입니다...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-lg text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">서류 관리</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['resume', 'portfolio', 'other'] as const).map((type) => (
          <div
            key={type}
            onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${typeFilter === type ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}
          >
            <p className="font-semibold capitalize">
              {type === 'resume'
                ? '이력서'
                : type === 'portfolio'
                  ? '포트폴리오'
                  : '기타'}
            </p>
            <p className="text-2xl font-bold">
              {documents.filter((d) => d.fileType === type).length}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        {filteredDocuments.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {filteredDocuments.map((doc) => (
              <li
                key={doc.id}
                className="p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center">
                  {iconMap[doc.fileType]}
                  <div>
                    <p className="font-semibold">{doc.fileName}</p>
                    <p className="text-sm text-gray-500">
                      업로드: {doc.uploadDate}
                    </p>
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
            <p className="text-gray-500">표시할 문서가 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
