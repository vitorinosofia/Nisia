import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson16: Aula = {
  id: 'fe-js-02',
  titulo: 'Aula 2 · Variáveis, constantes e tipos de dados',
  duracaoMin: 15,
  resumo: 'Escolha const por padrão, use let quando mudar e aplique template strings.',
  secoes: [
    {
      titulo: 'Primitivos e interpolação',
      texto: 'Evite var em código novo e use crases para interpolar expressões.',
      codigoExemplo: 'const msg = `Olá, ${nome}!`;',
    },
  ],
  checkpoint: ['Explicar quando usar const em vez de let'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente saudarAluna(nome, aulas) retornando "Olá, NOME! 2 aulas concluídas.".',
    codigoInicial: 'function saudarAluna(nome, aulas) {\n  // seu código aqui\n}',
    dicas: ['Use template string com nome e aulas.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'saudarAluna');
      if (typeof fn !== 'function') return falhaFuncao('saudarAluna');
      const out = String((fn as (n: string, a: number) => unknown)('Sofia', 2)).trim();
      return [{ passou: out === 'Olá, Sofia! 2 aulas concluídas.', descricao: `Recebido: ${out}` }];
    },
  },
};