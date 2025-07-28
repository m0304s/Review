// src/components/layout/AuthLayout.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import AuthLayout from './AuthLayout';

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('AuthLayout Component', () => {
  it('should render title, subtitle, and children', () => {
    const title = 'Test Title';
    const subtitle = 'Test Subtitle';
    const childText = 'This is the content';

    renderWithRouter(
      <AuthLayout title={title} subtitle={subtitle}>
        <p>{childText}</p>
      </AuthLayout>,
    );

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(subtitle)).toBeInTheDocument();
    expect(screen.getByText(childText)).toBeInTheDocument();
  });
});
