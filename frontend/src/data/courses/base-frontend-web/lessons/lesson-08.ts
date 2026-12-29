
import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson08: Aula = {
  id: 'fe-css-02',
  tipoAtividade: 'desafio',
  titulo: 'Aula 2 · Seletores, propriedades e valores',
  duracaoMin: 15,
  resumo: 'Diferencie elemento, classe e ID, combinadores e pseudoclasses.',
  secoes: [
    {
      titulo: 'Classes vs. IDs',
      texto: '.card é reutilizável; #topo deve ser único no documento.',
      codigoExemplo: '.card a:hover { text-decoration: underline; }',
    },
  ],
  checkpoint: ['Usar :focus visível para navegação por teclado'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente montarSeletorClasse(nome) retornando ".NOME".',
    codigoInicial: 'function montarSeletorClasse(nome) {\n  // seu código aqui\n}',
    dicas: ['Prefixe com ponto.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'montarSeletorClasse');
      if (typeof fn !== 'function') return falhaFuncao('montarSeletorClasse');
      const out = String((fn as (n: string) => unknown)('card')).trim();
      return [{ passou: out === '.card', descricao: `Recebido: ${out}` }];
    },
  },
};