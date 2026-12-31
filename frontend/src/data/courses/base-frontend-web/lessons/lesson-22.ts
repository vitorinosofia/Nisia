import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson22: Aula = {
  id: 'fe-js-08',
  titulo: 'Aula 8 · DOM e eventos: tornando páginas interativas',
  duracaoMin: 20,
  resumo: 'Use querySelector, addEventListener, preventDefault e textContent.',
  secoes: [
    {
      titulo: 'Segurança na manipulação',
      texto: 'Evite innerHTML com entrada de usuário para reduzir risco de XSS.',
      codigoExemplo: 'form.addEventListener("submit", (e) => e.preventDefault());',
    },
  ],
  checkpoint: ['Tratar submit com preventDefault'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente limparTexto(valor) retornando string sem espaços nas extremidades.',
    codigoInicial: 'function limparTexto(valor) {\n  // seu código aqui\n}',
    dicas: ['Use String(valor ?? "").trim().'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'limparTexto');
      if (typeof fn !== 'function') return falhaFuncao('limparTexto');
      const out = String((fn as (v: string) => unknown)('  nísia  '));
      return [{ passou: out === 'nísia', descricao: `Recebido: ${out}` }];
    },
  },
};