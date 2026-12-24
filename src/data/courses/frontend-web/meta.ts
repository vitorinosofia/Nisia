import type { TrilhaCurso } from '../../../types/tracks';

export const frontendWebMeta: Omit<TrilhaCurso, 'modulos'> = {
  slug: 'base-frontend-web',
  codigo: '01',
  tipo: 'Trilha',
  area: 'Frontend',
  nivel: 'Iniciante',
  corCapa: 'orange',
  titulo: 'Base Front-end (HTML, CSS, TS)',
  descricao:
    'Do zero na web até interfaces responsivas, lógica em JavaScript, tipagem com TypeScript e laboratório de desafios técnicos.',
  objetivo:
    'Construir fundamentos sólidos sem presumir experiência prévia e treinar leitura, depuração e resolução de provas técnicas.',
};