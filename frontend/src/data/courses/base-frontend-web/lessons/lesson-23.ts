import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson23: Aula = {
  id: 'fe-ts-01',
  titulo: 'Aula 1 · O que é TypeScript e por que utilizá-lo?',
  duracaoMin: 12,
  resumo: 'Entenda checagem estática e por que ela não substitui validação em runtime.',
  secoes: [
    {
      titulo: 'Tipos na compilação',
      texto: 'tsc ajuda a detectar incompatibilidades antes da execução.',
      codigoExemplo: 'function saudacao(nome: string): string { return `Olá, ${nome}!`; }',
    },
  ],
  checkpoint: ['Diferenciar erro estático de falha em runtime'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente saudacao(nome) retornando "Olá, NOME!".',
    codigoInicial: 'function saudacao(nome) {\n  // seu código aqui\n}',
    dicas: ['Retorne template string com nome.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'saudacao');
      if (typeof fn !== 'function') return falhaFuncao('saudacao');
      const out = String((fn as (n: string) => unknown)('Ana'));
      return [{ passou: out === 'Olá, Ana!', descricao: `Recebido: ${out}` }];
    },
  },
};