
import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson10: Aula = {
  id: 'fe-css-04',
  tipoAtividade: 'desafio',
  titulo: 'Aula 4 · Box Model: margin, padding e border',
  duracaoMin: 15,
  resumo: 'Use box-sizing: border-box para prever larguras e espaçamentos.',
  secoes: [
    {
      titulo: 'border-box',
      texto: 'Inclui conteúdo, padding e border na largura declarada.',
      codigoExemplo: '*, *::before, *::after { box-sizing: border-box; }',
    },
  ],
  checkpoint: ['Diferenciar padding (interno) de margin (externo)'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente larguraBorderBox(larguraDeclarada) retornando o próprio valor declarado.',
    codigoInicial: 'function larguraBorderBox(larguraDeclarada) {\n  // seu código aqui\n}',
    dicas: ['Com border-box, padding e border não somam fora da largura.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'larguraBorderBox');
      if (typeof fn !== 'function') return falhaFuncao('larguraBorderBox');
      const out = Number((fn as (w: number) => unknown)(300));
      return [{ passou: out === 300, descricao: `Esperado: 300 | Recebido: ${out}` }];
    },
  },
};