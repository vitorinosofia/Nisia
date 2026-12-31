import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson32: Aula = {
  id: 'fe-lab-03',
  titulo: 'Desafio 3 · Corrigir um layout quebrado',
  duracaoMin: 20,
  resumo: 'Calcule colunas seguras para evitar rolagem horizontal.',
  secoes: [{ titulo: 'Critério', texto: 'Em telas < 700px, use 1 coluna.' }],
  checkpoint: ['Sem estouro em 360px/390px'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente colunasPorLargura(largura) retornando 1, 2 ou 3.',
    codigoInicial: 'function colunasPorLargura(largura) {\n  // seu código aqui\n}',
    dicas: ['Use 1 (<700), 2 (<1000) e 3 (>=1000).'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'colunasPorLargura');
      if (typeof fn !== 'function') return falhaFuncao('colunasPorLargura');
      const f = fn as (w: number) => number;
      const ok = f(390) === 1 && f(800) === 2 && f(1200) === 3;
      return [{ passou: ok, descricao: `Colunas: ${ok ? 'ok' : 'falhou'}` }];
    },
  },
};