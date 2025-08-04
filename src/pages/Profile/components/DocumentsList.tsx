'use client';

import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import Button from '@/shared/components/Button';
import type { Document } from '@/shared/types/document';
import { RiFileTextLine, RiFolderLine, RiFileEditLine, RiDeleteBinLine } from 'react-icons/ri';

const iconMap = {
  resume: <RiFileTextLine className="text-2xl mr-4 text-gray-500" />,
  portfolio: <RiFolderLine className="text-2xl mr-4 text-gray-500" />,
  script: <RiFileEditLine className="text-2xl mr-4 text-gray-500" />,
};

interface DocumentsListProps {
  documents: Document[];
  onDelete: (fileUuid: string) => void;
  onPreview: (fileUuid: string, fileType: 'resume' | 'portfolio' | 'script') => void;
}

export default function DocumentsList({ documents, onDelete, onPreview }: DocumentsListProps) {
  // documents가 배열이 아니면 렌더링하지 않거나 대체 UI를 표시
  if (!Array.isArray(documents)) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">서류 관리</h2>
        <div className="text-center p-8 bg-white rounded-lg shadow-sm border">
          <p className="text-gray-500">문서 정보를 불러오는 데 실패했거나, 업로드된 문서가 없습니다.</p>
        </div>
      </div>
    );
  }

  const [typeFilter, setTypeFilter] = useState<'resume' | 'portfolio' | 'script' | ''>('');

  const formattedDocuments = useMemo(() => 
    documents.map(doc => ({
      ...doc,
      uploadDate: format(new Date(doc.uploadDate), 'yyyy년 MM월 dd일'),
      // fileName을 company와 job으로 조합하여 표시
      fileName: `${doc.company} - ${doc.job}`,
    })), [documents]);

  const filteredDocuments = useMemo(() => {
    if (!typeFilter) return formattedDocuments;
    return formattedDocuments.filter(doc => doc.fileType === typeFilter);
  }, [formattedDocuments, typeFilter]);

  const handleDelete = (docId: string, docName: string) => {
    if (window.confirm(`'${docName}' 파일을 정말로 삭제하시겠습니까?`)) {
      onDelete(docId);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">서류 관리</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['resume', 'portfolio', 'script'] as const).map(type => (
          <div key={type} onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${typeFilter === type ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
            <p className="font-semibold capitalize">{type === 'resume' ? '이력서' : type === 'portfolio' ? '포트폴리오' : '답변 스크립트'}</p>
            <p className="text-2xl font-bold">{documents.filter(d => d.fileType === type).length}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        {filteredDocuments.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {filteredDocuments.map(doc => (
              <li key={doc.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center">
                  {iconMap[doc.fileType]}
                  <div>
                    <p className="font-semibold">{doc.fileName}</p>
                    <p className="text-sm text-gray-500">
                      {doc.company} - {doc.job}
                    </p>
                    <p className="text-sm text-gray-500">업로드: {doc.uploadDate}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    className="text-sm py-1 px-2"
                    onClick={() => onPreview(doc.id, doc.fileType)}
                  >
                    미리보기
                  </Button>
                  <Button 
                    variant="danger" 
                    className="text-sm py-1 px-2"
                    onClick={() => handleDelete(doc.id, doc.fileName)}
                  >
                    <RiDeleteBinLine />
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