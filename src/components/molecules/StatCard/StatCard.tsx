import React from 'react';
import './StatCard.css';
import { Card } from '../Card/Card';

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  trend?: React.ReactNode;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, className = '' }) => {
  return (
    <Card className={['stat-card', className].filter(Boolean).join(' ')}>
      <div className="stat-content">
        {icon && <div className="stat-icon">{icon}</div>}
        <div className="stat-info">
          <p className="stat-value">{value}</p>
          <p className="stat-title">{title}</p>
          {trend && <p className="stat-trend">{trend}</p>}
        </div>
      </div>
    </Card>
  );
};
