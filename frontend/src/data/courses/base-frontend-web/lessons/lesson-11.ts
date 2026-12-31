
import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson11: Aula = {
  id: 'fe-css-05',
  titulo: 'Aula 5 · Tipografia, cores e unidades de medida',
  duracaoMin: 15,
  resumo: 'Use rem, line-height e contraste acessível para manter legibilidade.',
  secoes: [
    {
      titulo: 'Escala tipográfica',
      texto: 'rem se baseia no elemento raiz; px é fixo; vw/vh seguem a viewport.',
      codigoExemplo: ':root { font-size: 16px; } h1 { font-size: 2rem; line-height: 1.2; }',
    },
  ],
  checkpoint: ['Garantir contraste suficiente entre texto e fundo'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente pxParaRem(px, basePx = 16) retornando número.',
    codigoInicial: 'function pxParaRem(px, basePx = 16) {\n  // seu código aqui\n}',
    dicas: ['Divida px por basePx.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'pxParaRem');
      if (typeof fn !== 'function') return falhaFuncao('pxParaRem');
      const out = Number((fn as (p: number, b?: number) => unknown)(32, 16));
      return [{ passou: out === 2, descricao: `Esperado: 2 | Recebido: ${out}` }];
    },
  },
};