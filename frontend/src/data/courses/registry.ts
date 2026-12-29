import type { CorCapa, NivelEstudo, TrilhaCurso } from '../../types/tracks';

export interface CursoResumo {
  slug: string;
  codigo: string;
  tipo: 'Trilha' | 'Curso';
  area: 'Frontend' | 'Backend & Dados' | 'Gestão' | 'Atendimento';
  nivel: NivelEstudo;
  corCapa: CorCapa;
  titulo: string;
  descricao: string;
  totalAulas: number;
  load: () => Promise<TrilhaCurso>;
}

export const CURSOS_CATALOGO: CursoResumo[] = [
  {
    slug: 'base-frontend-web',
    codigo: '01',
    tipo: 'Trilha',
    area: 'Frontend',
    nivel: 'Iniciante',
    corCapa: 'orange',
    titulo: 'Base Front-end (HTML, CSS, TS)',
    descricao: 'Semântica, layout responsivo, acessibilidade e tipagem na prática.',
    totalAulas: 36,
    load: async () => (await import('./base-frontend-web')).default,
  },
];