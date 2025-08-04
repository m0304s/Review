// src/data/mockDocumentsData.ts
import type { Document } from '@/shared/types/document';
  
  export const mockDocumentsData: Document[] = [
    {
      id: 'doc1',
      fileName: '박현준_프론트엔드_이력서.pdf',
      fileType: 'resume',
      uploadDate: '2024년 7월 20일',
      fileUrl: '/path/to/fake/resume.pdf',
    },
    {
      id: 'doc2',
      fileName: '포트폴리오_웹사이트_링크.url',
      fileType: 'portfolio',
      uploadDate: '2024년 7월 18일',
      fileUrl: 'https://my-portfolio-site.com',
    },
    {
      id: 'doc3',
      fileName: '정보처리기사_자격증.jpg',
      fileType: 'script',
      uploadDate: '2024년 6월 1일',
      fileUrl: '/path/to/fake/certificate.jpg',
    },
  ];
  