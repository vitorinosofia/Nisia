import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson19: Aula = {
  id: 'fe-js-05',
  titulo: 'Aula 5 · Estruturas de repetição: for e while',
  duracaoMin: 15,
  resumo: 'Percorra coleções com for...of e garanta condição de parada em while.',
  secoes: [
    {
      titulo: 'Iteração legível',
      texto: 'for...of é direto quando você não precisa manipular o índice manualmente.',
      codigoExemplo: 'for (const curso of cursos) { console.log(curso); }',
    },
  ],
  checkpoint: ['Prevenir loops infinitos em while'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente contarItens(lista) retornando quantidade de elementos.',
    codigoInicial: 'function contarItens(lista) {\n  // seu código aqui\n}',
    dicas: ['Use Array.isArray e retorne length.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'contarItens');
      if (typeof fn !== 'function') return falhaFuncao('contarItens');
      const out = Number((fn as (l: unknown[]) => unknown)(['a', 'b', 'c']));
      return [{ passou: out === 3, descricao: `Esperado: 3 | Recebido: ${out}` }];
    },
  },
};