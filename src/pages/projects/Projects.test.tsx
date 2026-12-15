import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Projects } from './Projects';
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

const projects = [
  {
    id: 1,
    code: 'PRY-HUERTA',
    name: 'Huerta comunitaria',
    description: 'Descripción de la huerta comunitaria.',
    startDate: '2026-10-01',
    endDate: '2026-10-31',
    status: 'EN_CURSO',
    responsible: 'Ana Pérez',
    eventCount: 2,
  },
  {
    id: 2,
    code: 'PRY-BIBLIO',
    name: 'Biblioteca comunitaria',
    description: 'Descripción de la biblioteca comunitaria.',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    status: 'PLANIFICADO',
    responsible: 'Luis Gómez',
    eventCount: 1,
  },
] as const;

const mockApi = apiRequest as Mock;

describe('Projects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApi.mockImplementation(async (url: string) => {
      if (url === '/api/projects') return projects;
      if (url === '/api/projects/1') return projects[0];
      if (url === '/api/projects/2') return projects[1];
      throw new Error(`URL no esperada: ${url}`);
    });
  });

  it('muestra los datos del listado y permite filtrar con el buscador', async () => {
    render(<Projects />);

    expect(await screen.findByText('Huerta comunitaria')).toBeInTheDocument();
    expect(screen.getByText('PRY-HUERTA')).toBeInTheDocument();
    expect(screen.getByText('Ana Pérez')).toBeInTheDocument();
    expect(screen.getAllByText('Inicio')).toHaveLength(2);
    expect(screen.getAllByText('Término')).toHaveLength(2);
    expect(screen.getByText('En Curso')).toBeInTheDocument();
    expect(screen.getByText('Biblioteca comunitaria')).toBeInTheDocument();

    const search = screen.getByRole('textbox', { name: /Buscar proyectos/i });
    fireEvent.change(search, { target: { value: 'biblioteca' } });

    expect(screen.queryByText('Huerta comunitaria')).not.toBeInTheDocument();
    expect(screen.getByText('Biblioteca comunitaria')).toBeInTheDocument();
    expect(screen.getByText('Listado de Proyectos (1)')).toBeInTheDocument();
  });

  it('selecciona un proyecto y muestra su detalle', async () => {
    render(<Projects />);

    fireEvent.click(await screen.findByText('Huerta comunitaria'));

    expect(await screen.findByText('Descripción de la huerta comunitaria.')).toBeInTheDocument();
    expect(screen.getByText('Detalle del Proyecto')).toBeInTheDocument();
    expect(screen.getByText('Editar Proyecto')).toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledWith('/api/projects/1');
  });
});
