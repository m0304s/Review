// src/components/ui/Button.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Button from './Button';

// Button 컴포넌트는 내부적으로 react-router-dom의 Link를 사용하므로,
// 테스트 시 BrowserRouter로 감싸주어야 합니다.
const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Button Component', () => {
  it('should render a button with children', () => {
    renderWithRouter(<Button>Click Me</Button>);

    // "Click Me" 텍스트를 가진 버튼이 화면에 있는지 확인합니다.
    const buttonElement = screen.getByRole('button', { name: /click me/i });
    expect(buttonElement).toBeInTheDocument();
  });

  it('should render as a link when "asLink" prop is true', () => {
    renderWithRouter(
      <Button asLink href="/test-path">
        Go to Test
      </Button>,
    );

    // "Go to Test" 텍스트를 가진 링크가 화면에 있는지 확인합니다.
    const linkElement = screen.getByRole('link', { name: /go to test/i });
    expect(linkElement).toBeInTheDocument();
    expect(linkElement).toHaveAttribute('href', '/test-path');
  });

  it('should be disabled when "disabled" prop is true', () => {
    renderWithRouter(<Button disabled>Disabled Button</Button>);

    const buttonElement = screen.getByRole('button', {
      name: /disabled button/i,
    });
    expect(buttonElement).toBeDisabled();
  });
});
