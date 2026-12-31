import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson25: Aula = {
  id: 'fe-ts-03',
  titulo: 'Aula 3 · Interfaces e Type Aliases',
  duracaoMin: 18,
  resumo: 'Descreva objetos e propriedades opcionais com clareza.',
  secoes: [
    {
      titulo: 'Contratos compartilhados',
      texto: 'Propriedades opcionais (?) podem estar ausentes.',
      codigoExemplo: 'interface Curso { id: number; titulo: string; descricao?: string; }',
    },
  ],
  checkpoint: ['Diferenciar campo opcional de obrigatório'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente resumoCurso(curso) retornando "TITULO" ou "TITULO - DESCRICAO".',
    codigoInicial: 'function resumoCurso(curso) {\n  // seu código aqui\n}',
    dicas: ['Use fallback quando descricao não existir.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'resumoCurso');
      if (typeof fn !== 'function') return falhaFuncao('resumoCurso');
      const out = String((fn as (c: { titulo: string; descricao?: string }) => unknown)({ titulo: 'HTML' }));
      return [{ passou: out === 'HTML', descricao: `Recebido: ${out}` }];
    },
  },
};