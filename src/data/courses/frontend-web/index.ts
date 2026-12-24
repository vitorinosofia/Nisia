import type { TrilhaCurso } from '../../../types/tracks';
import { frontendWebMeta } from './meta';
import { frontendWebModules } from './modules';

export const frontendWebCourse: TrilhaCurso = {
  ...frontendWebMeta,
  modulos: frontendWebModules,
};

export default frontendWebCourse;