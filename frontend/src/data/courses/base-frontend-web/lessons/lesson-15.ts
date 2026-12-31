import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson15: Aula = {
  id: 'fe-js-01',
  titulo: 'Aula 1 · O que é JavaScript e como funciona no navegador?',
  duracaoMin: 12,
  resumo: 'Entenda execução no navegador, APIs da web e carregamento com defer.',
  secoes: [
    {
      titulo: 'Script com defer',
      texto: 'defer preserva a ordem e evita bloquear a leitura inicial do HTML.',
      codigoExemplo: '<script src="app.js" defer></script>',
    },
  ],
  checkpoint: ['Diferenciar execução no navegador de Node.js'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente montarTagScriptDefer(src) retornando <script src="SRC" defer></script>.',
    codigoInicial: 'function montarTagScriptDefer(src) {\n  // seu código aqui\n}',
    dicas: ['Use template string com defer.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'montarTagScriptDefer');
      if (typeof fn !== 'function') return falhaFuncao('montarTagScriptDefer');
      const out = String((fn as (s: string) => unknown)('app.js')).trim();
      return [{ passou: out === '<script src="app.js" defer></script>', descricao: `Recebido: ${out}` }];
    },
  },
};