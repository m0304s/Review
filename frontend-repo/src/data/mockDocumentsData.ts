// src/data/mockDocumentsData.ts
import type { ApiDocument } from '@/types/document';

export const mockDocumentsData: ApiDocument[] = [
  {
    fileUuid: 'mock-uuid-resume-01',
    fileType: 'resume',
    company: '카카오',
    job: '프론트엔드 개발자',
    fileUrl: 'https://example.com/mock-resume-kakao.pdf',
    uploadedAt: '2025-07-28T10:00:00.000Z',
  },
  {
    fileUuid: 'mock-uuid-portfolio-01',
    fileType: 'portfolio',
    company: '네이버',
    job: '백엔드 개발자',
    fileUrl: 'https://example.com/mock-portfolio-naver.pdf',
    uploadedAt: '2025-07-27T14:30:00.000Z',
  },
  {
    fileUuid: 'mock-uuid-script-01',
    fileType: 'script',
    company: '토스',
    job: '데브옵스 엔지니어',
    fileUrl: 'https://example.com/mock-script-toss.pdf',
    uploadedAt: '2025-07-26T18:45:00.000Z',
  },
  {
    fileUuid: 'mock-uuid-resume-02',
    fileType: 'resume',
    company: '배달의민족',
    job: 'iOS 개발자',
    fileUrl: 'https://example.com/mock-resume-baemin.pdf',
    uploadedAt: '2025-07-25T09:15:00.000Z',
  },
];