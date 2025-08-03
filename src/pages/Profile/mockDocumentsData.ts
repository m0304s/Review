// src/data/mockDocumentsData.ts
import type { ApiDocument } from '@/shared/types/document';
  
  export const mockDocumentsData: ApiDocument[] = [
    {
      fileUuid: 'doc1-uuid',
      company: 'SSAFY',
      job: '프론트엔드 개발자',
      fileType: 'resume',
      uploadedAt: '2024-07-20T10:00:00Z',
      fileUrl: '/path/to/fake/resume.pdf',
    },
    {
      fileUuid: 'doc2-uuid',
      company: 'SSAFY',
      job: '백엔드 개발자',
      fileType: 'portfolio',
      uploadedAt: '2024-07-18T14:30:00Z',
      fileUrl: 'https://my-portfolio-site.com',
    },
    {
      fileUuid: 'doc3-uuid',
      company: 'SSAFY',
      job: '데이터 분석가',
      fileType: 'script',
      uploadedAt: '2024-06-01T09:00:00Z',
      fileUrl: '/path/to/fake/certificate.jpg',
    },
  ];
  