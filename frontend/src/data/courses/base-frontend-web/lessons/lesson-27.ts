import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson27: Aula = {
  id: 'fe-ts-05',
  titulo: 'Aula 5 · Union Types, Optional Properties e Generics',
  duracaoMin: 20,
  resumo: 'Estreite unions e reutilize estruturas com generics <T>.',
  secoes: [
    {
      titulo: 'Generics',
      texto: 'Preservam o tipo entre entrada e saída sem recorrer a any.',
      codigoExemplo: 'function primeiro<T>(itens: T[]): T | undefined { return itens[0]; }',
    },
  ],
  checkpoint: ['Fazer narrowing antes de usar métodos específicos'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente ultimoItem(itens) retornando o último elemento ou undefined.',
    codigoInicial: 'function ultimoItem(itens) {\n  // seu código aqui\n}',
    dicas: ['Se vazio, retorne undefined.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'ultimoItem');
      if (typeof fn !== 'function') return falhaFuncao('ultimoItem');
      const out = (fn as (i: number[]) => number | undefined)([1, 2, 3]);
      return [{ passou: out === 3, descricao: `Esperado: 3 | Recebido: ${out}` }];
    },
  },
};