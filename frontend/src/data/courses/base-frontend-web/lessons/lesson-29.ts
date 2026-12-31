import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson29: Aula = {
  id: 'fe-ts-07',
  titulo: 'Aula 7 · Tratamento de erros e validação de informações',
  duracaoMin: 18,
  resumo: 'Valide entradas e retorne mensagens claras sem vazar detalhes internos.',
  secoes: [
    {
      titulo: 'Falhas controladas',
      texto: 'Retorne null ou resultado explícito para entradas inválidas.',
      codigoExemplo: 'if (!Number.isFinite(numero)) return null;',
    },
  ],
  checkpoint: ['Validar idade/números antes de calcular'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente converterIdade(valor) retornando inteiro >= 0 ou null.',
    codigoInicial: 'function converterIdade(valor) {\n  // seu código aqui\n}',
    dicas: ['Converta com Number e confira Number.isInteger e >= 0.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'converterIdade');
      if (typeof fn !== 'function') return falhaFuncao('converterIdade');
      const f = fn as (v: string) => number | null;
      const ok = f('24') === 24 && f('-1') === null && f('abc') === null;
      return [{ passou: ok, descricao: `Validação de idade: ${ok ? 'ok' : 'falhou'}` }];
    },
  },
};