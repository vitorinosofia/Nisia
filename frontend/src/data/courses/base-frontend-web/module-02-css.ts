// module-02-css.ts
import type { Modulo } from '../../../types/tracks';
import { lesson07 } from './lessons/lesson-07';
import { lesson08 } from './lessons/lesson-08';
import { lesson09 } from './lessons/lesson-09';
import { lesson10 } from './lessons/lesson-10';

export const module02Css: Modulo = {
  id: 'base-fe-module-02',
  titulo: 'Módulo 2 · CSS e construção visual',
  descricao: 'Seletores, cascata, Box Model, tipografia, Flexbox, Grid e responsividade.',
  aulas: [lesson07, lesson08, lesson09, lesson10],
};