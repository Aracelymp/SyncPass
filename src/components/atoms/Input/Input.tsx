import React from 'react';
import './Input.css';
import { Label } from '../Label/Label';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, id, className = '', ...props }) => {
  return (
    <div className="input-group">
      {label && (
        id ? (
          <Label htmlFor={id}>{label}</Label>
        ) : (
          <label className="input-label">{label}</label>
        )
      )}
      <input id={id} className={`input-field ${className}`.trim()} {...props} />
    </div>
  );
};
