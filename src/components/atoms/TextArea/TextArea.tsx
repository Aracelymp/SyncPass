import React from 'react';
import './TextArea.css';
import { Label } from '../Label/Label';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  id: string;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, id, className = '', ...props }) => {
  const textarea = (
    <textarea
      id={id}
      className={['input-field', className].filter(Boolean).join(' ')}
      {...props}
    />
  );

  if (!label) {
    return textarea;
  }

  return (
    <div className="input-group">
      <Label htmlFor={id!}>{label}</Label>
      {textarea}
    </div>
  );
};
