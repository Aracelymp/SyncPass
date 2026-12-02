import React from 'react';
import './SearchField.css';
import { Input } from '../../atoms/Input/Input';

interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const SearchField: React.FC<SearchFieldProps> = (props) => {
  return <Input {...props} />;
};
