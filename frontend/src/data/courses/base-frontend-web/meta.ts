// src/data/courses/base-frontend-web/meta.ts
import type { TrilhaCurso } from '../../../types/tracks';

export const baseFrontendMeta: Omit<TrilhaCurso, 'modulos'> = {
  slug: 'base-frontend-web',
  codigo: '01',
  tipo: 'Trilha',
  area: 'Frontend',
  nivel: 'Iniciante',
  corCapa: 'orange',
  titulo: 'Base Front-end (HTML, CSS, JavaScript e TypeScript)',
  descricao:
    'Sequência progressiva da web ao TypeScript, com exemplos, checkpoints, desafios técnicos e projeto final.',
  objetivo:
    'Estruturar páginas semânticas, criar layouts responsivos, adicionar interatividade e organizar dados com tipagem.',
};