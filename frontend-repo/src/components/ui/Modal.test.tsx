// src/components/ui/Modal.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Modal from './Modal';

describe('Modal Component', () => {
  it('should not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}}>
        <p>Modal Content</p>
      </Modal>,
    );

    // isOpen이 false일 때, "Modal Content" 텍스트가 화면에 없는지 확인합니다.
    // queryByText는 요소가 없으면 null을 반환하여 테스트를 통과시킵니다.
    const contentElement = screen.queryByText('Modal Content');
    expect(contentElement).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={() => {}}>
        <p>Modal Content</p>
      </Modal>,
    );

    // isOpen이 true일 때, "Modal Content" 텍스트가 화면에 있는지 확인합니다.
    const contentElement = screen.getByText('Modal Content');
    expect(contentElement).toBeInTheDocument();
  });

  it('should call onClose when the overlay is clicked', () => {
    // onClose 함수가 호출되었는지 추적하기 위해 mock 함수를 만듭니다.
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose}>
        <p>Modal Content</p>
      </Modal>,
    );

    // 오버레이(배경) 역할을 하는 div를 클릭합니다.
    // Modal 컴포넌트의 구조에 따라 testid를 사용하거나 다른 방식으로 선택할 수 있습니다.
    // 여기서는 오버레이 div에 특정 역할을 부여하지 않았으므로, 내용 바깥쪽을 클릭하는 것을 시뮬레이션합니다.
    const overlay =
      screen.getByText('Modal Content').parentElement?.parentElement;
    if (overlay) {
      fireEvent.click(overlay);
    }

    // onClose 함수가 1번 호출되었는지 확인합니다.
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
