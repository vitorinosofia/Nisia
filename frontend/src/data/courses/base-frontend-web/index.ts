
import type { TrilhaCurso } from '../../../types/tracks';
import { baseFrontendMeta } from './meta';
import { module01WebHtml } from './module-01-web-html';
import { module02Css } from './module-02-css';
import { module03JavaScript } from './module-03-javascript';
import { module04TypeScript } from './module-04-typescript';
import { module05Challenges } from './module-05-challenges';

export const baseFrontendCourse: TrilhaCurso = {
  ...baseFrontendMeta,
  modulos: [
    module01WebHtml,
    module02Css,
    module03JavaScript,
    module04TypeScript,
    module05Challenges,
  ],
};

export const baseFrontendWebCourse = baseFrontendCourse;
export const baseFrontendWebMeta = baseFrontendMeta;

export default baseFrontendCourse;