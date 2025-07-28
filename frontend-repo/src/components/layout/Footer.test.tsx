// src/components/layout/Footer.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Footer from './Footer';

describe('Footer Component', () => {
  it('should render the copyright text', () => {
    render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>,
    );

    // 저작권 텍스트에 "Re:View"가 포함되어 있는지 확인합니다.
    const copyrightElement = screen.getByText(
      /© 2025 Re:View. All rights reserved./i,
    );
    expect(copyrightElement).toBeInTheDocument();
  });
});
