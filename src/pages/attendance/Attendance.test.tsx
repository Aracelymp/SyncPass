import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Attendance } from './Attendance';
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

const events = [
  {
    id: 1,
    projectName: 'Huerta comunitaria',
    title: 'Jornada de siembra',
    startsAt: '2026-10-28T09:00:00',
    endsAt: '2026-10-28T12:00:00',
    capacity: 20,
    enrolledCount: 2,
    attendedCount: 1,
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
      attended: true,
      method: 'QR',
      registeredAt: '2026-10-28T09:15:00',
    },
    {
      userId: 3,
      fullName: 'Carlos Ruiz',
      username: 'cruiz',
      email: 'carlos@example.com',
      enrolled: true,
      attended: false,
      method: null,
      registeredAt: null,
    },
  ],
};

const mockApi = apiRequest as Mock;

describe('Attendance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApi.mockImplementation(async (url: string) => {
      if (url === '/api/events') return events;
      if (url === '/api/events/1/detail') return detail;
      throw new Error(`URL no esperada: ${url}`);
    });
  });

  it('carga participantes, permite filtrarlos y muestra las acciones del coordinador', async () => {
    render(<Attendance />);

    expect(await screen.findByText('María López')).toBeInTheDocument();
    expect(screen.getByText('Carlos Ruiz')).toBeInTheDocument();
    expect(screen.getByText('Asistió')).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar walk-in' })).toBeInTheDocument();

    const search = screen.getByRole('textbox', { name: /Buscar participantes/i });
    fireEvent.change(search, { target: { value: 'maría' } });

    expect(screen.getByText('María López')).toBeInTheDocument();
    expect(screen.queryByText('Carlos Ruiz')).not.toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledWith('/api/events/1/detail');
  });
});
