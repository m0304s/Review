import React from 'react';
import { Link } from 'react-router-dom';

interface ButtonProps {
  children: React.ReactNode;
  asLink?: boolean;
  href?: string;
  variant?: 'primary' | 'outline' | 'danger'; // danger variant 추가
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export default function Button({
  children,
  asLink = false,
  href = '#',
  variant = 'primary',
  className = '',
  onClick,
  disabled = false,
}: ButtonProps) {
  const baseClasses =
    'px-4 py-2 rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
    danger: 'bg-red-600 text-white hover:bg-red-700', // danger 스타일 추가
  };

  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${className}`;

  if (asLink) {
    return (
      <Link to={href} className={combinedClasses}>
        {children}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={combinedClasses} disabled={disabled}>
      {children}
    </button>
  );
}
