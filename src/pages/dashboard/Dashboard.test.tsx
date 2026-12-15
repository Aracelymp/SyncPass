import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { Dashboard } from './Dashboard';
import { apiRequest } from '../../services/apiClient';

vi.mock('../../components/organisms/AppLayout/AppLayout', () => ({
  AppLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../services/apiClient', () => ({
  apiRequest: vi.fn(),
  ApiError: class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  },
}));

const projects = [
  {
    id: 1,
    code: 'PRY-HUERTA',
    name: 'Huerta comunitaria',
    description: 'Proyecto comunitario',
    startDate: '2026-10-01',
    endDate: '2026-10-31',
    status: 'EN_CURSO',
    responsible: 'Ana Pérez',
    eventCount: 3,
    createdAt: '2026-09-01T00:00:00',
  },
];

const events = [
  {
    id: 1,
    projectId: 1,
    projectName: 'Huerta comunitaria',
    title: 'Jornada de siembra',
    description: 'Evento comunitario',
    location: 'Parque central',
    startsAt: '2026-10-28T09:00:00',
    endsAt: '2026-10-28T12:00:00',
    capacity: 20,
    qrToken: 'SP-1',
    status: 'PROGRAMADO',
    enrolledCount: 8,
    attendedCount: 5,
    averageRating: null,
  },
];

const mockApi = apiRequest as Mock;

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApi.mockImplementation(async (url: string) => {
      if (url === '/api/projects') return projects;
      if (url === '/api/events') return events;
      throw new Error(`URL no esperada: ${url}`);
    });
  });

  it('muestra los indicadores reales y los proyectos recientes', async () => {
    render(<Dashboard />);

    expect(screen.getByRole('heading', { name: 'Panel de Control' })).toBeInTheDocument();
    expect(await screen.findByText('Huerta comunitaria')).toBeInTheDocument();
    expect(screen.getByText('En Curso')).toBeInTheDocument();
    expect(screen.getByText('3 eventos')).toBeInTheDocument();
    expect(screen.getByText('Total Proyectos')).toBeInTheDocument();
    expect(screen.getByText('Total Asistencias')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });
});
