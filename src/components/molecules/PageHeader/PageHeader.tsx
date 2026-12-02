import React from 'react';
import './PageHeader.css';

interface PageHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  children,
  className,
  titleClassName = 'page-title',
  subtitleClassName = 'page-subtitle',
}) => {
  const header = (
    <div className={children ? 'page-header' : className ?? 'page-header'}>
      <h1 className={titleClassName}>{title}</h1>
      {subtitle && <p className={subtitleClassName}>{subtitle}</p>}
    </div>
  );

  if (!children) {
    return header;
  }

  return (
    <div className={className ?? 'page-header-row'}>
      {header}
      {children}
    </div>
  );
};
