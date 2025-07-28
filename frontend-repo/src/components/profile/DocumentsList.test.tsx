// src/components/profile/DocumentsList.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import DocumentsList from './DocumentsList';
import type { Document } from '@/types/document';

const mockDocuments: Document[] = [
  {
    id: '1',
    fileName: 'resume.pdf',
    fileType: 'resume',
    uploadDate: '2024-01-01',
    fileUrl: '/resume.pdf',
  },
  {
    id: '2',
    fileName: 'portfolio.pdf',
    fileType: 'portfolio',
    uploadDate: '2024-01-02',
    fileUrl: '/portfolio.pdf',
  },
];

// react-router-dom의 useNavigate를 mocking합니다.
const mockedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockedNavigate,
  };
});

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('DocumentsList Component', () => {
  it('should filter documents when a type card is clicked', () => {
    renderWithRouter(
      <DocumentsList documents={mockDocuments} loading={false} error={null} />,
    );

    // 처음에는 모든 문서가 보입니다.
    expect(screen.getByText('resume.pdf')).toBeInTheDocument();
    expect(screen.getByText('portfolio.pdf')).toBeInTheDocument();

    // "포트폴리오" 필터 카드를 클릭합니다.
    const portfolioFilter = screen.getByText(/포트폴리오/i);
    fireEvent.click(portfolioFilter);

    // 포트폴리오만 보이고, 이력서는 보이지 않아야 합니다.
    expect(screen.queryByText('resume.pdf')).not.toBeInTheDocument();
    expect(screen.getByText('portfolio.pdf')).toBeInTheDocument();
  });

  it('should call navigate for mock file preview', () => {
    renderWithRouter(
      <DocumentsList documents={mockDocuments} loading={false} error={null} />,
    );

    // resume.pdf의 미리보기 버튼을 찾습니다.
    const previewButton = screen.getAllByRole('button', {
      name: /미리보기/i,
    })[0];
    fireEvent.click(previewButton);

    // navigate 함수가 올바른 경로로 호출되었는지 확인합니다.
    expect(mockedNavigate).toHaveBeenCalledWith(
      '/preview-mock?file=resume.pdf',
    );
  });
});
