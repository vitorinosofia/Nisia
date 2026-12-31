import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson20: Aula = {
  id: 'fe-js-06',
  titulo: 'Aula 6 · Funções, parâmetros e retornos',
  duracaoMin: 18,
  resumo: 'Escreva funções com responsabilidade única e retorno explícito.',
  secoes: [
    {
      titulo: 'Guarda de entrada',
      texto: 'Retorne cedo em casos inválidos, como total igual a zero.',
      codigoExemplo: 'if (total === 0) return 0;',
    },
  ],
  checkpoint: ['Diferenciar parâmetro de argumento'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente calcularProgresso(concluidas, total) retornando percentual arredondado.',
    codigoInicial: 'function calcularProgresso(concluidas, total) {\n  // seu código aqui\n}',
    dicas: ['Se total <= 0, retorne 0.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'calcularProgresso');
      if (typeof fn !== 'function') return falhaFuncao('calcularProgresso');
      const out = Number((fn as (c: number, t: number) => unknown)(3, 6));
      return [{ passou: out === 50, descricao: `Esperado: 50 | Recebido: ${out}` }];
    },
  },
};