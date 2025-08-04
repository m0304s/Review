// src/shared/components/LinkButton.tsx
import React from 'react';
import { Link, type LinkProps } from 'react-router-dom';

type LinkButtonProps = {
  children: React.ReactNode;
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
} & LinkProps;

export default function LinkButton({
  children,
  variant = 'primary',
  size = 'default',
  className = '',
  ...props
}: LinkButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-md text-sm font-semibold transition-colors focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    outline: 'border border-gray-300 bg-transparent hover:bg-gray-100 text-gray-800',
    ghost: 'hover:bg-gray-100 hover:text-gray-900',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  const sizeClasses = {
    default: 'h-10 py-2 px-4',
    sm: 'h-9 px-3 rounded-md',
    lg: 'h-11 px-8 rounded-md',
  };

  const combinedClasses = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    className
  ].join(' ');

  return (
    <Link className={combinedClasses} {...props}>
      {children}
    </Link>
  );
}
