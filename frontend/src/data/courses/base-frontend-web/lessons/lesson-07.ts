import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson07: Aula = {
  id: 'fe-css-01',
  tipoAtividade: 'desafio',
  titulo: 'Aula 1 · O que é CSS e como funciona a estilização?',
  duracaoMin: 10,
  resumo: 'Separe estrutura e estilo usando folhas externas e regras claras.',
  secoes: [
    {
      titulo: 'Regra CSS',
      texto: 'Seletor + bloco de declarações (propriedade: valor).',
      codigoExemplo: 'body { background: #FAF6F0; color: #1F1F1F; }',
    },
  ],
  checkpoint: ['Preferir <link rel="stylesheet"> ao estilo inline'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente montarRegraCss(seletor, prop, valor) retornando "SELETOR { prop: valor; }".',
    codigoInicial: 'function montarRegraCss(seletor, prop, valor) {\n  // seu código aqui\n}',
    dicas: ['Use template string com ponto e vírgula.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'montarRegraCss');
      if (typeof fn !== 'function') return falhaFuncao('montarRegraCss');
      const out = String((fn as (...a: string[]) => unknown)('.card', 'padding', '16px')).trim();
      return [{ passou: out === '.card { padding: 16px; }', descricao: `Recebido: ${out}` }];
    },
  },
};