import React from 'react';
import './Banner.css';
import { Button } from '../../atoms/Button/Button';

interface BannerProps {
  variant: 'error' | 'success' | 'warning' | 'info';
  children: React.ReactNode;
  onRetry?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export const Banner: React.FC<BannerProps> = ({
  variant,
  children,
  onRetry,
  dismissible,
  onDismiss,
  className = '',
}) => {
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';
  const ariaLive = variant === 'success' ? 'polite' : undefined;

  return (
    <div
      className={`banner banner-${variant} ${className}`.trim()}
      role={role}
      aria-live={ariaLive}
    >
      {onRetry ? <span>{children}</span> : children}
      {onRetry && (
        <Button type="button" variant="outline" onClick={onRetry}>
          Reintentar
        </Button>
      )}
      {dismissible && onDismiss && (
        <button
          type="button"
          className="banner-dismiss"
          aria-label="Cerrar"
          onClick={onDismiss}
        >
          ×
        </button>
      )}
    </div>
  );
};
