import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson35: Aula = {
  id: 'fe-lab-06',
  titulo: 'Desafio 6 · Depuração de código',
  duracaoMin: 20,
  resumo: 'Corrija comparações e contagens com mudança mínima.',
  secoes: [{ titulo: 'Critério', texto: 'Evite divisão por zero e coerção ambígua.' }],
  checkpoint: ['Causa raiz identificada e testada'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente mediaSegura(soma, qtd) retornando 0 se qtd <= 0.',
    codigoInicial: 'function mediaSegura(soma, qtd) {\n  // seu código aqui\n}',
    dicas: ['Valide qtd antes de dividir.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'mediaSegura');
      if (typeof fn !== 'function') return falhaFuncao('mediaSegura');
      const f = fn as (s: number, q: number) => number;
      return [{ passou: f(10, 0) === 0 && f(10, 2) === 5, descricao: 'Validação de divisão segura ok' }];
    },
  },
};