import React, { useCallback, useEffect, useState } from 'react';
import { AppLayout } from '../../components/organisms/AppLayout/AppLayout';
import { Card } from '../../components/molecules/Card/Card';
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader';
import { Banner } from '../../components/molecules/Banner/Banner';
import { StatCard } from '../../components/molecules/StatCard/StatCard';
import { Badge } from '../../components/atoms/Badge/Badge';
import { ApiError, apiRequest } from '../../services/apiClient';
import './Dashboard.css';

type ProjectStatus = 'PLANIFICADO' | 'EN_CURSO' | 'FINALIZADO';

interface Project {
  id: number;
  code: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  responsible: string;
  eventCount: number;
  createdAt: string;
}

interface DashboardEvent {
  id: number;
  projectId: number;
  projectName: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  qrToken: string;
  status: string;
  enrolledCount: number;
  attendedCount: number;
  averageRating: number | null;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  PLANIFICADO: 'Planificación',
  EN_CURSO: 'En Curso',
  FINALIZADO: 'Finalizado',
};

const describeError = (error: unknown): string => {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return 'Tu sesión expiró. Vuelve a iniciar sesión.';
      case 403:
        return 'No tienes permisos para ver estos datos.';
      case 0:
        return 'No se pudo conectar con el servidor.';
      default:
        return `No se pudo cargar el panel (error ${error.status}).`;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado.';
};

const statusClass = (status: ProjectStatus): string =>
  `status-${status.toLowerCase().replace(/_/g, '-')}`;

export const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [events, setEvents] = useState<DashboardEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const [projectsData, eventsData] = await Promise.all([
        apiRequest<Project[]>('/api/projects'),
        apiRequest<DashboardEvent[]>('/api/events'),
      ]);
      setProjects(projectsData);
      setEvents(eventsData);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const totalProjects = projects.length;
  const totalEvents = events.length;
  const totalEnrollments = events.reduce(
    (sum, event) => sum + (event.enrolledCount || 0),
    0,
  );
  const totalAttendances = events.reduce(
    (sum, event) => sum + (event.attendedCount || 0),
    0,
  );

  const recentProjects = projects.slice(0, 3);

  const stats = [
    {
      title: 'Total Proyectos',
      value: isLoading ? '—' : totalProjects.toString(),
      icon: '📁',
      color: 'primary',
    },
    {
      title: 'Total Eventos',
      value: isLoading ? '—' : totalEvents.toString(),
      icon: '📅',
      color: 'secondary',
    },
    {
      title: 'Total Inscritos',
      value: isLoading ? '—' : totalEnrollments.toString(),
      icon: '👥',
      color: 'accent',
    },
    {
      title: 'Total Asistencias',
      value: isLoading ? '—' : totalAttendances.toString(),
      icon: '✅',
      color: 'accent-light',
    },
  ];

  return (
    <AppLayout>
      <div className="dashboard">
        <PageHeader
          className="dashboard-header"
          titleClassName="dashboard-title"
          subtitleClassName="dashboard-subtitle"
          title="Panel de Control"
          subtitle={isLoading ? 'Cargando datos reales...' : 'Resumen general de SyncPass'}
        />

        {error && (
          <Banner variant="error" onRetry={() => void loadData()}>
            {error}
          </Banner>
        )}

        <div className="stats-grid">
          {stats.map((stat, index) => (
            <StatCard
              key={index}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
            />
          ))}
        </div>

        <div className="dashboard-content">
          <Card title="Proyectos Recientes">
            <div className="projects-list">
              {isLoading ? (
                <p className="no-selection">Cargando proyectos...</p>
              ) : recentProjects.length === 0 ? (
                <p className="no-selection">No hay proyectos registrados.</p>
              ) : (
                recentProjects.map((project) => (
                  <div key={project.id} className="project-item">
                    <div className="project-info">
                      <h4 className="project-name">{project.name}</h4>
                      <p className="project-meta">{project.eventCount} eventos</p>
                    </div>
                    <Badge variant="project-status" className={statusClass(project.status)}>
                      {STATUS_LABELS[project.status]}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};
