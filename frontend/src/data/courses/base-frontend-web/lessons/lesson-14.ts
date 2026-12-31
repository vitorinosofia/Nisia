import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson14: Aula = {
  id: 'fe-css-08',
  titulo: 'Aula 8 · Responsividade e Media Queries',
  duracaoMin: 18,
  resumo: 'Adote mobile-first, imagens fluidas e breakpoints guiados pelo conteúdo.',
  secoes: [
    {
      titulo: 'Mobile-first',
      texto: 'Comece em 360px/390px sem rolagem horizontal e expanda com min-width.',
      codigoExemplo: 'img { max-width: 100%; height: auto; }',
    },
  ],
  checkpoint: ['Testar em 390px, 768px e 1440px'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente faixaViewport(largura) retornando "mobile" (<768), "tablet" (<1280) ou "desktop".',
    codigoInicial: 'function faixaViewport(largura) {\n  // seu código aqui\n}',
    dicas: ['Use condicionais com 768 e 1280.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'faixaViewport');
      if (typeof fn !== 'function') return falhaFuncao('faixaViewport');
      const f = fn as (w: number) => string;
      const ok = f(390) === 'mobile' && f(900) === 'tablet' && f(1440) === 'desktop';
      return [{ passou: ok, descricao: `Faixas de viewport: ${ok ? 'ok' : 'falhou'}` }];
    },
  },
};