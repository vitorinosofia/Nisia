import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson18: Aula = {
  id: 'fe-js-04',
  titulo: 'Aula 4 · Condicionais: if, else e switch',
  duracaoMin: 15,
  resumo: 'Classifique estados com clareza e conheça truthy/falsy.',
  secoes: [
    {
      titulo: 'Falsy comuns',
      texto: 'false, 0, "", null, undefined e NaN são avaliados como falsos.',
      codigoExemplo: 'if (percentual === 100) return "Concluído";',
    },
  ],
  checkpoint: ['Evitar aninhamento excessivo de condicionais'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente statusProgresso(pct) retornando "Não iniciado", "Em andamento" ou "Concluído".',
    codigoInicial: 'function statusProgresso(pct) {\n  // seu código aqui\n}',
    dicas: ['Trate pct <= 0, pct >= 100 e o intervalo intermediário.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'statusProgresso');
      if (typeof fn !== 'function') return falhaFuncao('statusProgresso');
      const f = fn as (p: number) => string;
      const ok = f(0) === 'Não iniciado' && f(50) === 'Em andamento' && f(100) === 'Concluído';
      return [{ passou: ok, descricao: `Status: ${ok ? 'ok' : 'falhou'}` }];
    },
  },
};