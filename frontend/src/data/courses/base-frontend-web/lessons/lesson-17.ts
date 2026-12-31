import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson17: Aula = {
  id: 'fe-js-03',
  titulo: 'Aula 3 · Operadores e expressões',
  duracaoMin: 15,
  resumo: 'Use igualdade estrita (===), resto (%) e curto-circuito lógico.',
  secoes: [
    {
      titulo: 'Comparações seguras',
      texto: '=== evita coerção implícita de tipos.',
      codigoExemplo: 'const podeAcessar = idade >= 18 && ativo === true;',
    },
  ],
  checkpoint: ['Preferir === e !== em comparações'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente precoComDesconto(preco, percentual) retornando valor final.',
    codigoInicial: 'function precoComDesconto(preco, percentual) {\n  // seu código aqui\n}',
    dicas: ['Calcule preco * (1 - percentual / 100).'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'precoComDesconto');
      if (typeof fn !== 'function') return falhaFuncao('precoComDesconto');
      const out = Number((fn as (p: number, d: number) => unknown)(100, 15));
      return [{ passou: out === 85, descricao: `Esperado: 85 | Recebido: ${out}` }];
    },
  },
};