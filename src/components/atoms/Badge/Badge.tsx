import React from 'react';
import './Badge.css';

interface BadgeProps {
  variant: string;
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant, children, className = '' }) => {
  return <span className={[variant, className].filter(Boolean).join(' ')}>{children}</span>;
};
