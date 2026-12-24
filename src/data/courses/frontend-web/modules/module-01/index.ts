import type { Modulo } from '../../../../../types/tracks';
import { lesson01 } from './lesson-01';
import { lesson02 } from './lesson-02';
import { module01Challenges } from './challenges';

export const module01: Modulo = {
  id: 'mod-fe-1',
  titulo: 'Módulo 1 · Fundamentos e prática',
  descricao: 'Leitura em texto + desafio de prova técnica.',
  aulas: [lesson01, lesson02, ...module01Challenges],
};