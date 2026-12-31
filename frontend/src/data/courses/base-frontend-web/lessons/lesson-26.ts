import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson26: Aula = {
  id: 'fe-ts-04',
  titulo: 'Aula 4 · Arrays, objetos e tipagem de funções',
  duracaoMin: 18,
  resumo: 'Tipe coleções, parâmetros e retornos para evitar bugs silenciosos.',
  secoes: [
    {
      titulo: 'Funções tipadas',
      texto: 'Deixe entradas e saídas explícitas em funções de domínio.',
      codigoExemplo: 'function contarConcluidas(lista: { concluida: boolean }[]): number { return 0; }',
    },
  ],
  checkpoint: ['Tipar coleções e retornos de funções'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente contarConcluidas(lista) retornando quantidade com concluida === true.',
    codigoInicial: 'function contarConcluidas(lista) {\n  // seu código aqui\n}',
    dicas: ['Filtre por item.concluida e retorne length.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'contarConcluidas');
      if (typeof fn !== 'function') return falhaFuncao('contarConcluidas');
      const out = Number((fn as (l: { concluida: boolean }[]) => unknown)([{ concluida: true }, { concluida: false }]));
      return [{ passou: out === 1, descricao: `Esperado: 1 | Recebido: ${out}` }];
    },
  },
};