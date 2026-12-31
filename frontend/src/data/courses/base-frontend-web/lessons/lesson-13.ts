import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson13: Aula = {
  id: 'fe-css-07',
  titulo: 'Aula 7 · CSS Grid e organização de layouts',
  duracaoMin: 18,
  resumo: 'Organize grades bidimensionais com minmax(0, 1fr) e repeat().',
  secoes: [
    {
      titulo: 'Colunas seguras',
      texto: 'minmax(0, 1fr) evita que textos longos estourem colunas.',
      codigoExemplo: '.grade { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }',
    },
  ],
  checkpoint: ['Combinar Grid e Flexbox conforme a necessidade da seção'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente totalCelulasGrid(colunas, linhas) retornando colunas * linhas.',
    codigoInicial: 'function totalCelulasGrid(colunas, linhas) {\n  // seu código aqui\n}',
    dicas: ['Multiplique colunas por linhas.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'totalCelulasGrid');
      if (typeof fn !== 'function') return falhaFuncao('totalCelulasGrid');
      const out = Number((fn as (c: number, l: number) => unknown)(3, 4));
      return [{ passou: out === 12, descricao: `Esperado: 12 | Recebido: ${out}` }];
    },
  },
};