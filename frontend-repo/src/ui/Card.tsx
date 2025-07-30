import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg' | 'none'; // padding prop에 'none' 추가
  shadow?: 'sm' | 'md' | 'lg' | 'none';
}

const paddingClasses = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
  none: 'p-0', // 'none'에 대한 클래스 추가
};

const shadowClasses = {
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
  none: 'shadow-none',
};

export default function Card({ children, className = '', padding = 'md', shadow = 'md' }: CardProps) {
  const paddingClass = paddingClasses[padding];
  const shadowClass = shadowClasses[shadow];

  return (
    <div className={`bg-white rounded-lg ${paddingClass} ${shadowClass} ${className}`}>
      {children}
    </div>
  );
}
