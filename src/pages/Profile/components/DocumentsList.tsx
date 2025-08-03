'use client';

import { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { deleteFile, getPreviewUrl } from '../api';
import Button from '@/shared/components/Button';
import type { Document, ApiDocument } from '@/shared/types/document';
import { RiFileTextLine, RiFolderLine, RiFileEditLine, RiDeleteBinLine } from 'react-icons/ri';

const iconMap = {
  resume: <RiFileTextLine className="text-2xl mr-4 text-gray-500" />,
  portfolio: <RiFolderLine className="text-2xl mr-4 text-gray-500" />,
  script: <RiFileEditLine className="text-2xl mr-4 text-gray-500" />,
};

interface DocumentsListProps {
  initialDocuments: ApiDocument[];
}

export default function DocumentsList({ initialDocuments }: DocumentsListProps) {
  const [typeFilter, setTypeFilter] = useState<'resume' | 'portfolio' | 'script' | ''>('');
  const queryClient = useQueryClient();

  // ProfileView에서 내려준 초기 데이터를 컴포넌트에서 사용할 형태로 매핑
  const documents: Document[] = useMemo(() => 
    initialDocuments.map(doc => ({
      id: doc.fileUuid,
      fileName: `${doc.company} - ${doc.job}`,
      fileType: doc.fileType,
      fileUrl: doc.fileUrl,
      uploadDate: format(new Date(doc.uploadedAt), 'yyyy년 MM월 dd일'),
    })), [initialDocuments]);

  const deleteMutation = useMutation({
    mutationFn: deleteFile,
    onSuccess: () => {
      // 파일 삭제 성공 시, 'myPageData' 쿼리를 무효화하여 전체 데이터를 다시 불러옴
      queryClient.invalidateQueries({ queryKey: ['myPageData'] });
    },
    onError: (error) => {
      console.error("파일 삭제 실패:", error);
      alert("파일 삭제에 실패했습니다.");
    },
  });

  const previewMutation = useMutation({
    mutationFn: ({ fileUuid, fileType }: { fileUuid: string; fileType: 'resume' | 'portfolio' | 'script' }) => 
      getPreviewUrl(fileUuid, fileType),
    onSuccess: (data) => {
      window.open(data.url, '_blank', 'noopener,noreferrer');
    },
    onError: (error) => {
      console.error("미리보기 실패:", error);
      alert("미리보기를 불러오는 데 실패했습니다.");
    },
  });

  const handleDelete = (docId: string, docName: string) => {
    if (window.confirm(`'${docName}' 파일을 정말로 삭제하시겠습니까?`)) {
      deleteMutation.mutate(docId);
    }
  };

  const handlePreview = (doc: Document) => {
    previewMutation.mutate({ fileUuid: doc.id, fileType: doc.fileType });
  };

  const filteredDocuments = useMemo(() => {
    if (!typeFilter) return documents;
    return documents.filter(doc => doc.fileType === typeFilter);
  }, [documents, typeFilter]);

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
                    <p className="text-sm text-gray-500">업로드: {doc.uploadDate}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    className="text-sm py-1 px-2"
                    onClick={() => handlePreview(doc)}
                    disabled={previewMutation.isPending && previewMutation.variables?.fileUuid === doc.id}
                  >
                    {previewMutation.isPending && previewMutation.variables?.fileUuid === doc.id ? '로딩중...' : '미리보기'}
                  </Button>
                  <Button 
                    variant="danger" 
                    className="text-sm py-1 px-2"
                    onClick={() => handleDelete(doc.id, doc.fileName)}
                    disabled={deleteMutation.isPending}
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