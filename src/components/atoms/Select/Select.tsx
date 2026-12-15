import React from 'react';
import './Select.css';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select: React.FC<SelectProps> = ({ className, children, ...props }) => {
  return (
    <select className={['select', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </select>
  );
};
