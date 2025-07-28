// src/components/profile/ProfileTabs.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ProfileTabs from './ProfileTabs';

describe('ProfileTabs Component', () => {
  it('should call setActiveTab with the correct tab id when a tab is clicked', () => {
    const setActiveTabMock = vi.fn();
    render(<ProfileTabs activeTab="profile" setActiveTab={setActiveTabMock} />);

    // "지원서 관리" 탭 버튼을 클릭합니다.
    const documentsTab = screen.getByRole('button', { name: /지원서 관리/i });
    fireEvent.click(documentsTab);

    // setActiveTab 함수가 'documents' 인자와 함께 호출되었는지 확인합니다.
    expect(setActiveTabMock).toHaveBeenCalledWith('documents');
  });
});
