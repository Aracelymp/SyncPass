import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Events } from './Events';
import { apiRequest } from '../../services/apiClient';

vi.mock('../../components/organisms/AppLayout/AppLayout', () => ({
  AppLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, role: 'DOCENTE_COORDINADOR', fullName: 'Coordinadora' },
  }),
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

const projects = [{ id: 1, code: 'PRY-HUERTA', name: 'Huerta comunitaria' }];

const events = [
  {
    id: 10,
    projectId: 1,
    projectName: 'Huerta comunitaria',
    title: 'Jornada de siembra',
    description: 'Descripción del evento de prueba.',
    location: 'Parque central',
    startsAt: '2026-10-28T09:00:00',
    endsAt: '2026-10-28T12:00:00',
    capacity: 20,
    qrToken: 'SP-1',
    status: 'PROGRAMADO',
    enrolledCount: 5,
    attendedCount: 0,
    averageRating: null,
  },
];

const detail = {
  event: events[0],
  participants: [
    {
      userId: 2,
      fullName: 'María López',
      username: 'mlopez',
      email: 'maria@example.com',
      enrolled: true,
      attended: false,
      method: null,
      registeredAt: null,
    },
  ],
};

const mockApi = apiRequest as Mock;

describe('Events', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApi.mockImplementation(async (url: string) => {
      if (url === '/api/projects') return projects;
      if (url === '/api/events' || url.startsWith('/api/events?')) return events;
      if (url === '/api/events/10/detail') return detail;
      throw new Error(`URL no esperada: ${url}`);
    });
  });

  it('muestra el listado, filtra con el buscador y carga el detalle al seleccionar', async () => {
    render(<Events />);

    expect(await screen.findByText('Jornada de siembra')).toBeInTheDocument();
    expect(screen.getByText('PRY-HUERTA')).toBeInTheDocument();
    expect(screen.getByText('Programado', { selector: '.event-status' })).toBeInTheDocument();
    expect(screen.getByText(/Parque central/)).toBeInTheDocument();

    const search = screen.getByRole('textbox', { name: /Buscar eventos/i });
    fireEvent.change(search, { target: { value: 'no coincide' } });

    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
    expect(screen.queryByText('Jornada de siembra')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: '' } });
    fireEvent.click(await screen.findByText('Jornada de siembra'));

    expect(await screen.findByText('Descripción del evento de prueba.')).toBeInTheDocument();
    expect(screen.getByText('María López')).toBeInTheDocument();
    expect(screen.getByText('Inscrito')).toBeInTheDocument();
    expect(screen.getByText('Editar Evento')).toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledWith('/api/events/10/detail');
  });
});
