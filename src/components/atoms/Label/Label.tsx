import React from 'react';
import './Label.css';

interface LabelProps {
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}

export const Label: React.FC<LabelProps> = ({ htmlFor, children, className = '' }) => {
  return (
    <label htmlFor={htmlFor} className={['input-label', className].filter(Boolean).join(' ')}>
      {children}
    </label>
  );
};
