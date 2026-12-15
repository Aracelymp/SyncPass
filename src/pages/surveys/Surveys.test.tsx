import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Surveys } from './Surveys';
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
    enrolledCount: 5,
    attendedCount: 4,
  },
];

const summary = {
  eventId: 1,
  responseCount: 2,
  averageRating: 4.5,
  averageOrganization: 4,
  averageImpact: 4.5,
  recommendRate: 100,
  comments: ['Excelente actividad'],
};

const surveys = [
  {
    id: 1,
    eventId: 1,
    userId: 2,
    participantName: 'María López',
    rating: 5,
    organizationRating: 4,
    impactRating: 5,
    comment: 'Muy buena organización',
    wouldRecommend: true,
    submittedAt: '2026-10-28T10:00:00',
    clientId: 'c-1',
  },
];

const mockApi = apiRequest as Mock;

describe('Surveys', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApi.mockImplementation(async (url: string) => {
      if (url === '/api/events') return events;
      if (url === '/api/events/1/survey/summary') return summary;
      if (url === '/api/events/1/surveys') return surveys;
      throw new Error(`URL no esperada: ${url}`);
    });
  });

  it('muestra el resumen, las encuestas recibidas y habilita el envío al completar el formulario', async () => {
    const { container } = render(<Surveys />);

    expect(await screen.findByText('Evento: Jornada de siembra')).toBeInTheDocument();
    expect(await screen.findByText('Excelente actividad')).toBeInTheDocument();
    expect(screen.getByText('María López')).toBeInTheDocument();
    expect(screen.getByText('100.0%')).toBeInTheDocument();

    const submit = screen.getByRole('button', { name: /Complete todas las preguntas/i });
    expect(submit).toBeDisabled();

    fireEvent.click(container.querySelector('input[name="rating"][value="5"]')!);
    fireEvent.click(container.querySelector('input[name="organizationRating"][value="4"]')!);
    fireEvent.click(container.querySelector('input[name="impactRating"][value="5"]')!);
    fireEvent.click(container.querySelector('input[name="wouldRecommend"][value="yes"]')!);

    const enabledSubmit = screen.getByRole('button', { name: 'Enviar Encuesta' });
    expect(enabledSubmit).toBeEnabled();
  });
});
