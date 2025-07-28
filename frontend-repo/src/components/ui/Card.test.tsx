// src/components/ui/Card.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Card from './Card';

describe('Card Component', () => {
  it('should render children correctly', () => {
    // Card 컴포넌트 안에 테스트용 텍스트를 넣어 렌더링합니다.
    render(
      <Card>
        <p>This is the card content.</p>
      </Card>,
    );

    // "This is the card content." 텍스트가 화면에 보이는지 확인합니다.
    const contentElement = screen.getByText('This is the card content.');
    expect(contentElement).toBeInTheDocument();
  });

  it('should apply additional classNames', () => {
    render(
      <Card className="custom-class">
        <p>Content</p>
      </Card>,
    );

    // Card의 최상위 div가 'custom-class'를 포함하는지 확인합니다.
    // getByText로 내용을 찾은 후, 그것의 부모 요소를 검사합니다.
    const contentElement = screen.getByText('Content');
    expect(contentElement.parentElement).toHaveClass('custom-class');
  });
});
